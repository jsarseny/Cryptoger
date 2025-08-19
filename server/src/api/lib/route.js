import express from "express";
import multer from "multer";
import APISLP from "./longpoll.js";
import ApiError from "./error.js";
import ApiMethods from "../method/index.js";
import * as EndToEnd from "./EndToEnd/index.js";
import requiredFields from "./requiredFields.js";
import { getServerState } from "../method/auth.js";
import MongoDB from "../mongodb/index.js";

var Mongo = null;
MongoDB.onconnect(Latest => Mongo = Latest);

export const publicMethods = [ "auth.verify", "auth.login", "auth.registration" ];

const ApiMethodHandler = (request, response) => {
    const method = request.url.split("/method/").pop().split("?")[0];
    const body = request.body;
    if (!method || !/\./.test(method)) return response.json(new ApiError());

    if (!body) return response.json(new ApiError(400, "The API request must contain a \"body\" field"));
    body.Request = request;
    
    ApiMethods.invoke("auth.verify", body, verifyResponse => {
        if (
            (verifyResponse.response && "number" === typeof verifyResponse.response.userId)
            || publicMethods.includes(method)
        ) {
            return ApiMethods.invoke(method, body, ApiMethodResponse => {
                ApiMethodResponse.method = method;
                
                return response.json(ApiMethodResponse);
            });
        } 
        
        response.json(new ApiError(1337, undefined, { 
            fields: { method }
        }));
    });
}

const ApiRoute = express();
const multerUpload = multer();

ApiRoute.use(express.json({ limit: "256mb" }));
ApiRoute.use(express.urlencoded({ extended: true, limit: "256mb" }));
ApiRoute.use(multerUpload.array("files"));

ApiRoute.get("/initial", (request, response) => {
    return response.json({
        error: false,
        response: getServerState()
    });
});

/**
 * The Application Programming Interface Secure (APIS):
 *      The proxy for /api/method/[namespace].[method];
 *      Includes Client-Server End-to-End Encryption
 *      Using RSA + AES standarts for encrypt requests/response, also RSA Signature Verification
 *      Support all the API methods
 * (C) Arseny Kornilov 2021
 * https://github.com/jsarseny
 */
const decryptApis = async (request, mustAuth = true) => {
    try {
        if (
            !requiredFields(request.body, [ "binary", "guid" ])
            || (mustAuth && !request.body.userId)
            || (!mustAuth && !request.body.userId && !request.body.publicKey)
            || !EndToEnd.isValidE2EFormat(request.body.binary)
        ) return new ApiError();

        const { EKM, ERSAK, EKMS } = request.body.binary;
        var { userId, publicKey } = request.body;

        if (userId) {
            const user = await Mongo.Users.findOne({ id: userId });
            
            if (
                (!user && mustAuth)
                || (!user && !publicKey)
                || (user && user.private && !user.private.publicKey)
            ) return new ApiError();

            publicKey = user.private.publicKey || publicKey;
        }

        var decrypted = EndToEnd.decrypt({ EKM, ERSAK, EKMS }, undefined, {
            use: true,
            publicKey,
            format: "pkcs8-public-pem"
        });

        if ("string" === typeof decrypted) decrypted = JSON.parse(decrypted);

        if (!decrypted || "object" !== typeof decrypted) return new ApiError();
        if (decrypted.error) return decrypted;

        if (
            !decrypted.data
            || !requiredFields(decrypted.data, [ "url", "body" ])
        ) return new ApiError();

        request.url = decrypted.data.url;
        request.body = decrypted.data.body;

        return {
            error: false,
            authorized: Boolean(userId),
            response: request
        }
    } catch (error) {
        return new ApiError();
    }
}

ApiRoute.post("/apis", async (request, response) => {
    const data = await decryptApis(request, false);

    if (data.error || !data.response) return response.json(data);
    if (!data.response.url || !/^\/api\/method\//.test(data.response.url)) return response.json(new ApiError());

    return ApiMethodHandler(data.response, response);
});

ApiRoute.post("/apislp", async (request, response) => {
    const data = await decryptApis(request, true);

    if (data.error || !data.response) return response.json(data);
    if (
        !data.authorized
        || !data.response.url 
        || !/^\/api\/longpoll(\/)?/.test(data.response.url)
    ) return response.json(new ApiError());

    return APISLP.Middleware(data.response, response);
});

ApiRoute.post("/fileloader", async (request, response) => {
    //if (!requiredFields(request.body, [ "file", "target" ])) return response.json(new ApiError());
    //if (![ "profile" ].includes(request.body)) return response.json(new ApiError());
    //console.log(request.files);
    //const fileLoader = await loadFile(request.file, {
    //    path: "../../upload/profile"
    //});
    //return response.json(fileLoader);
});

ApiRoute.post("/longpoll", APISLP.Middleware);
ApiRoute.post("/method/*", ApiMethodHandler);

ApiRoute.all("*", (request, response, next) => next());

export default ApiRoute;