import { 
    ApiUser,
    ApiGateway, 
    ApiGatewayRoot, 
    ApiMethodResponse, 
} from "./types";

import ApiUsers from "./users";
import ApiLongpoll from "./lib/longpoll";
import requiredFields from "./lib/requiredFields";

import API, { APIListners } from ".";
import ApiCrypto, { BinaryData } from "./lib/crypto";
import ApiCache, { setApiStatistic } from "./lib/cache";

import { debounce } from "../utils/schedulers";
import { cacheServerState } from "./auth";

export const encryptForServer = (body: string | object) => {
    const binary = ApiCrypto.encrypt(body, {
        publicKey: String(ApiCache.get().server.publicKey),
    }, { use: true });

    return {
        binary,
        guid: createUUID(),

        ...(() => {
            const { authorized, publicKey, userId } = ApiCache.get().private;

            return authorized ? { userId } : { publicKey }
        })()
    }
}

export const encryptForUser = async (userId: number, payload: object | string): Promise<BinaryData | false> => {
    const call = await API.method.invoke("users.get", { userIds: userId });
    if (call.error || !call.response) return false;

    const { publicKey } = call.response[0] as ApiUser;
    return ApiCrypto.encrypt(payload, {
        publicKey,
        publicKeySize: 2048
    }, { use: true });
}

export const decryptFromUser = async (userId: number, binary: BinaryData): Promise<any> => {
    const call = await API.method.invoke("users.get", { userIds: userId });
    if (call.error || !call.response) return false;

    const privateKey = String(ApiCache.get().private.privateKey);
    const { publicKey } = call.response[0] as ApiUser;

    var decrypted = ApiCrypto.decrypt(binary, privateKey, true, publicKey);
    
    while ("string" === typeof decrypted) {
        decrypted = JSON.parse(decrypted);
    }

    return decrypted;
}

// @ts-ignore
export const createUUID = () => ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => {
    return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16);
});

export const initApiCache = function(force?: boolean, serverStatePreset?: ApiMethodResponse) {
    return new Promise(async resolve => {
        const Then = (state: ApiMethodResponse) => {
            // @ts-ignore
            if (!state.error && state.response) cacheServerState(state.response);
    
            const priv = ApiCache.get().private;
            if (force || !ApiCrypto.testKeys(priv)) {
                const keyPair = ApiCrypto.generateKeyPair(2048);
                ApiCache.set(prev => ({
                    ...prev,
                    private: {
                        ...prev.private,
                        publicKey: keyPair.publicKey,
                        privateKey: keyPair.privateKey
                    }
                }));

                return ApiUsers.setPublicKey({
                    access_token: String(ApiCache.get().private.access_token),
                    publicKey: keyPair.publicKey
                }, function(result) {
                    if (result.error || result.response !== 200) console.warn("[API]: Failed to users.setPublicKey:", result);

                    return resolve(ApiCache.get());
                });
            } else return resolve(ApiCache.get());
        }
        
        if (serverStatePreset) return Then(serverStatePreset);
    
        const serverState = await fetch("/api/initial");
        serverState.json().then(Then);
    });
}

// caching requests that were not sent successfully the first time
const SCHEDULED_REQUESTS: {
    method: string;
    options?: object;
    forceCache?: boolean;
}[] = [];

const distributeScheduledRequests = () => {
    if (!SCHEDULED_REQUESTS || !SCHEDULED_REQUESTS.length) return;

    SCHEDULED_REQUESTS.forEach(request => {
        let { 
            method, options, forceCache 
        } = request;

        buildRequest(method, options, forceCache);
    });

    SCHEDULED_REQUESTS.length = 0;
}

const scheduleUrgentRequest = async (
    request: {
        method: string;
        options?: object;
        forceCache?: boolean;
    }, 
    timeout: number
): Promise<ApiMethodResponse | void> => {
    console.info(`[API]: Scheduled urgent request for method "${request.method}" (${timeout} ms)`);

    const callback = async () => {
        let { 
            method, options, forceCache 
        } = request;

        return await buildRequest(method, options, forceCache); 
    }

    if (!timeout) return await callback();

    const scheduled = debounce(callback, timeout, false);

    return scheduled();
}

const URGENT_TIMEOUT = 0;

export const buildRequest: (
    method: string,
    options?: object,
    forceCache?: boolean
) => Promise<ApiMethodResponse> = (
    method, 
    options = {},
    forceCache = false
) => {
    return new Promise(async resolve => {
        const currentGateway = ApiGateway + method;
        const Request = new XMLHttpRequest();
        
        const handleError = (error: Error | unknown) => {
            console.warn(`[API Error]: [buildRequest] Catched unexpected error: ${error}\nRequest was cached like "scheduled"`);

            return resolve({
                error: {
                    error_code: Request.status,
                    error_msg: Request.response
                }
            });
        }

        const cachedServerState = ApiCache.get().server;
        if (
            forceCache 
            || !cachedServerState 
            || !requiredFields(cachedServerState, [ "publicKey", "publicKeySize" ])
        ) await initApiCache();

        try {
            Request.open("post", ApiGatewayRoot + "/apis", true);
            Request.setRequestHeader("Content-type", "application/json; charset=utf-8");
            Request.responseType = "json";

            const payload = encryptForServer({
                data: {
                    url: currentGateway,
                    body: options
                }
            });

            Request.send(JSON.stringify(payload));

            Request.onload = async function() {
                if (!this.response) return resolve({
                    error: {
                        error_code: 400,
                        error_msg: "Bad request!"
                    }
                });

                var response = this.response;

                if (
                    response.error 
                    && response.error.error_code === 1337
                    && method !== "auth.verify"
                ) APIListners.trigger("authError");

                if (
                    response.error 
                    && response.error.error_code === 1300
                ) response = await scheduleUrgentRequest({
                    method, options, forceCache
                }, URGENT_TIMEOUT);

                if (!response.error) distributeScheduledRequests();

                return resolve(response);
            }
            
            Request.onerror = (event) => handleError(event);
        } catch (error) {
            return handleError(error);
        } finally {
            setApiStatistic("requests", 1);
        }
    });
}

export const shouldUpdate = (timestamp: number) => {
    return (
        navigator.onLine 
        && ApiLongpoll.status === 200
        && +new Date() - timestamp >= 3.6e+6
    );
}

export const shouldDelete = (timestamp: number) => {
    return +new Date() - timestamp >= 8.64e+7;
}