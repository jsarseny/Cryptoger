import ApiCache, { ApiCacheScheme } from "./lib/cache";
import ApiError from "./lib/error";
import requiredFields from "./lib/requiredFields";
import { buildRequest, initApiCache } from "./common";
import { Auth } from "./types";

export const cacheServerState: (object: {
    publicKey: string | null;
    publicKeySize: number | null;
    timestamp: number | null; 
}) => ApiCacheScheme = (object) => {
    const { publicKey, publicKeySize, timestamp } = object;
    return ApiCache.set(prev => ({
        ...prev,
        server: {
            ...prev.server,
            publicKey,
            publicKeySize,
            offsetTime: timestamp ? timestamp - +new Date : prev.server.offsetTime
        }
    }));
}

const ApiAuth: Auth = {
    login: function login(body, callback) {
        if (!requiredFields(body, [ "login", "password" ])) return callback(new ApiError());
        return buildRequest("auth.login", body).then(function(result) {
            if (!result.error && result.response) {
                ApiCache.set(prev => ({
                    ...prev,
                    private: {
                        ...prev.private,
                        access_token: result.response.access_token || null,
                        userId: result.response.userId || null
                    }
                }));

                initApiCache(true, result);
            }
            return callback(result);
        });
    },
    registration: function registration(body, callback) {
        if (!requiredFields(body, [ 
            "firstname", "surname", "login",
            "password", "hash"
        ])) return callback(new ApiError());

        return buildRequest("auth.registration", body).then(function(result) {
            if (!result.error && result.response) {
                ApiCache.set(prev => ({
                    ...prev,
                    private: {
                        ...prev.private,
                        access_token: result.response.access_token || null,
                        userId: result.response.userId || null
                    }
                }));

                initApiCache(true, result);
            }
            return callback(result);
        });
    },
    verify: function verify(body, callback) {
        return buildRequest("auth.verify", body).then(function(result) {
            if (!result.error && result.response) {
                ApiCache.set(prev => ({
                    ...prev,
                    private: {
                        ...prev.private,
                        userId: result.response.userId || null,
                        authorized: result.response.userId && true
                    }
                }));

                initApiCache(false, result);
            } else ApiCache.set(prev => ({
                ...prev,
                private: {
                    ...prev.private,
                    authorized: false
                }
            }));


            return callback(result);
        });
    }
}

export default ApiAuth;