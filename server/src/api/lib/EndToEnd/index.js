import fs from "fs";
import path from "path";
import crypto from "crypto";

import NodeRSA from "node-rsa";
import CryptoJS from "crypto-js";

import ApiLog from "../log.js";
import ApiError from "../error.js";
import requiredFields from "../requiredFields.js";

const RSA_KEY_SIZE = 4096;
const RSA_KEY_EXPONENT = "65537";
const RSA_PRIVATE_KEY_FORMAT = "pkcs1-private-pem";
const RSA_PUBLIC_KEY_FORMAT = "pkcs8-public-pem";

const RSA_KEY_REGEX = /-----BEGIN [^-]+-----([A-Za-z0-9+\/=\s]+)-----END [^-]+-----/;
const BASE64_REGEX = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;

const PRIVATE_KEY_PATH = path.resolve("./src/api/privateKey.pem");
const PUBLIC_KEY_PATH = path.resolve("./src/api/publicKey.pem");

const EndToEnd = {
    public: null,
    private: null,
    size: null,

    init({
        bits = 4096,
        exponent = "65537"
    }) {
        const self = this;
        const install = function() {
            ApiLog.print(`RSA key pair generation in progress...\n size: ${bits} bits\n exponent: ${exponent}`);
            var RSA = new NodeRSA();
            RSA.generateKeyPair(bits, exponent);

            self.private = RSA.exportKey("private");
            self.public = RSA.exportKey("public");
            self.size = RSA.getKeySize() || 4096;

            fs.writeFileSync(PRIVATE_KEY_PATH, self.private);
            fs.writeFileSync(PUBLIC_KEY_PATH, self.public);

            return ApiLog.print("EndToEnd init with new pair of keys");
        }

        try {
            const privateBuffer = fs.readFileSync(PRIVATE_KEY_PATH);
            const publicBuffer = fs.readFileSync(PUBLIC_KEY_PATH);

            if (
                !publicBuffer
                || !privateBuffer
                || !RSA_KEY_REGEX.test(publicBuffer.toString("utf-8"))
                || !RSA_KEY_REGEX.test(privateBuffer.toString("utf-8"))
            ) return install();

            self.private = privateBuffer.toString("utf-8");
            self.public = publicBuffer.toString("utf-8");
            self.size = 4096;
        } catch (err) {
            return install();
        }
    }
}

EndToEnd.init({
    bits: RSA_KEY_SIZE,
    exponent: RSA_KEY_EXPONENT
});

export const getPublicKey = () => EndToEnd.public;
export const getKeySize = () => RSA_KEY_SIZE;

/**
 * Encrypt any json payload using RSA & AES with signature
 * @param {object} payload Payload needed for encryption
 * @param {object} encryptOptions Set options for custom encryption params
 * @param {object} signOptions Options of signature generation
 * @return {{ EKM: string, ERSAK: string, EKMS: string } | ApiError} binary
 */
export const encrypt = (payload = {}, encryptOptions = {}, signOptions = {}) => {
    const options = {
        publicKey: encryptOptions.publicKey || EndToEnd.public,
        publicKeySize: encryptOptions.publicKeySize || getKeySize() || 4096
    }

    try {
        const Encryptor = new NodeRSA();
        Encryptor.setOptions({ encryptionScheme: "pkcs1", signingScheme: "pkcs1", environment: "browser" });
        const RSA = {
            public: Encryptor.importKey(options.publicKey, RSA_PUBLIC_KEY_FORMAT),
            private: Encryptor.importKey(EndToEnd.private, RSA_PRIVATE_KEY_FORMAT)
        }
    
        const M = JSON.stringify(payload);
        const K = crypto.randomBytes(options.publicKeySize / 8).toString("hex");
        const EKM = CryptoJS.AES.encrypt(M, K).toString();
        const ERSAK = RSA.public.encrypt(K, "base64");

        const EKMS = (opt => {
            if (!opt || !opt.use) return "";
            opt.privateKey = opt.privateKey || EndToEnd.private;

            if (opt.privateKey) {
                const privateKey = Encryptor.importKey(opt.privateKey, RSA_PRIVATE_KEY_FORMAT);
        
                return privateKey.sign(K, "base64");
            }

            return RSA.private.sign(K, "base64");
        })(signOptions);

        return {
            EKM,
            ERSAK,
            EKMS
        }
    } catch (err) {
        ApiLog.print("Failed to EndToEnd.encrypt;", err);
        return new ApiError();
    }
}

/**
 * Decrypt any RSA & AES binary data into source material
 * @param {object | string} data an object encrypted by EndToEnd.encrypt or in identical conditions. Can be in json format
 * @param {object} signOptions Options of signature check
 * @returns {any} decrypted data in free format
 */
export const decrypt = (data = {}, privateKey, signOptions = {}) => {
    try {
        privateKey = privateKey || EndToEnd.private;

        const binary = "string" === typeof data ? JSON.parse(data) : data;
        if (!isValidE2EFormat(binary)) return new ApiError();
        const { EKM, ERSAK, EKMS } = binary;

        const Encryptor = new NodeRSA();
        Encryptor.setOptions({ encryptionScheme: "pkcs1", signingScheme: "pkcs1", environment: "browser" });
        const RSA = Encryptor.importKey(privateKey, RSA_PRIVATE_KEY_FORMAT);

        const K = RSA.decrypt(ERSAK, "utf8").toString("utf8");
        const M = CryptoJS.AES.decrypt(EKM, K).toString(CryptoJS.enc.Utf8);

        if (signOptions && signOptions.use) {
            const publicKey = Encryptor.importKey(
                signOptions.publicKey || EndToEnd.public, 
                signOptions.format || RSA_PUBLIC_KEY_FORMAT
            );

            const signatureValidation = publicKey.verify(K, EKMS, "utf8", "base64");
            if (!signatureValidation) return new ApiError(1300);
        }

        try {
            return "string" === typeof M ? JSON.parse(M) : M;
        } catch (ex) {
            return M;
        }
    } catch (err) {
        // Heavy logout
        ApiLog.print("Failed to EndToEnd.decrypt;", err);
        return new ApiError();
    }
}

export const isValidE2EFormat = binary =>{
    if (!requiredFields(binary, [ "EKM", "ERSAK", "EKMS" ])) return false;

    const { EKM, ERSAK, EKMS } = binary;

    if (
        !BASE64_REGEX.test(EKM)
        || !BASE64_REGEX.test(ERSAK)
        || !BASE64_REGEX.test(EKMS)
    ) return false;

    return true;
}