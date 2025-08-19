import CryptoJS from "crypto-js";
import JSEncrypt from "../core/JSEncrypt/index.js";
import ApiCache from "./cache";
import ApiError from "./error";

export interface BinaryData {
    EKM: string;
    ERSAK: string;
    EKMS: string;
}

type Encrypt = (
    payload: string | object,
    encryptOptions: {
        publicKey: string;
        publicKeySize?: number;
    },
    signOptions?: {
        use: boolean;
        privateKey?: string;
    }
) => BinaryData;
type Decrypt = (
    binary: BinaryData,
    privateKey: string,
    useSign?: boolean,
    publicKey?: string
) => any;
type GenerateKeyPair = (size: number) => {
    publicKey: string;
    privateKey: string;
    size: number;
}

interface ApiCryptoModule {
    encrypt: Encrypt;
    decrypt: Decrypt;
    createSign: (source: string, privateKey?: string) => string;
    verifySign: (str: string, sign: string, publicKey?: string) => boolean;

    generateKeyPair: GenerateKeyPair;
    testKeys: ({ publicKey, privateKey }: {
        publicKey?: string | null;
        privateKey?: string | null;
    }) => boolean;
}

const HASH_HELPER = (str: string) => String(CryptoJS.SHA256(str));

const ApiCrypto: ApiCryptoModule = {
    encrypt: function encrypt(payload, encryptOptions, signOptions) {
        const message = "string" !== typeof payload ? JSON.stringify(payload) : payload;
        const publicKey = encryptOptions.publicKey;
        const publicKeySize = encryptOptions.publicKeySize || ApiCache.get().server.publicKeySize || 4096;

        const RSA = new JSEncrypt();
        RSA.setPublicKey(publicKey);

        const M = message;
        const K = new JSEncrypt({ 
            default_key_size: String(publicKeySize / 8) 
        }).getPrivateKeyB64();

        const Binary = {
            // should rollup `M` on JSON one more time ⊙﹏⊙∥
            EKM: CryptoJS.AES.encrypt(M, K).toString(),
            ERSAK: String(RSA.encrypt(K)),
            EKMS: ""
        }

        if (signOptions) {
            const { use, privateKey } = signOptions;
            
            if (use) Binary.EKMS = ApiCrypto.createSign(K, privateKey);
        }

        return Binary;
    },

    decrypt: function decrypt(
        binary, 
        privateKey, 
        useSign = true,
        publicKey
    ) {
        try {
            if ("object" !== typeof binary) binary = JSON.parse(binary);
        } catch (ex) {}

        if (!binary || !binary.EKM || !binary.ERSAK) return false;
        const RSA = new JSEncrypt();
        RSA.setPrivateKey(privateKey);

        // ERSAK -> K: decrypt to AES secret key for parse `EKM`
        const decryptedERSAK = String(RSA.decrypt(binary.ERSAK));
        // EKM -> M: decrypt to source data, using `K` AES secret key
        const decryptedEKM = CryptoJS.AES.decrypt(binary.EKM, decryptedERSAK).toString(CryptoJS.enc.Utf8);

        if (
            useSign 
            && binary.EKMS 
            && !this.verifySign(decryptedERSAK, binary.EKMS, publicKey)
        ) {
            console.warn("[API]: Failed to verify signature", JSON.parse(decryptedEKM));

            // IDK HOW TO FIX, GOD HELP ME PLS
            //return new ApiError(403, "This data has been corrupted!");
        };

        try {
            return JSON.parse(decryptedEKM);
        } catch (ex) {
            return decryptedEKM;
        }
    },

    createSign: function createSign(source, privateKey) {
        const RSA = new JSEncrypt();

        if (privateKey) RSA.setPrivateKey(privateKey);
        else {
            var cachePrivateKey = ApiCache.get().private.privateKey;
            if (!cachePrivateKey) return "false";

            RSA.setPrivateKey(cachePrivateKey);
        }

        return RSA.sign(source, HASH_HELPER, "sha256").toString();
    },

    verifySign: function verifySign(str, sign, publicKey) {
        publicKey = publicKey || String(ApiCache.get().private.publicKey);
        const RSA = new JSEncrypt();
        RSA.setPublicKey(publicKey);

        return RSA.verify(str, sign, HASH_HELPER);
    },

    generateKeyPair: function generateKeyPair(size = 2048) {
        const RSA = new JSEncrypt({ default_key_size: String(size) });

        return {
            publicKey: RSA.getPublicKey(),
            privateKey: RSA.getPrivateKey(),
            size: size
        }
    },

    testKeys: function testKeys({ publicKey, privateKey }) {
        if (!publicKey && !privateKey) return false;

        if (
            (publicKey && !/-----BEGIN [^-]+-----([A-Za-z0-9+\/=\s]+)-----END [^-]+-----/.test(publicKey))
            || (privateKey && !/-----BEGIN [^-]+-----([A-Za-z0-9+\/=\s]+)-----END [^-]+-----/.test(privateKey))
        ) return false;

        return true;
    }
}

export const hashText = function(text: string, parseString?: boolean) {
    var hval = 0x811c9dc5;
    for (var i = 0, l = text.length; i < l; i++) {
        hval ^= text.charCodeAt(i);
        hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
    }
    if (parseString) return ("0000000" + (hval >>> 0).toString(16)).substr(-8);
    return hval >>> 0;
}

export default ApiCrypto;