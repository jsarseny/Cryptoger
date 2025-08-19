import ApiAuth from "./auth";
import ApiUsers from "./users";
import ApiDialogs from "./dialogs";
import ApiMessages from "./messages";

import ApiIndexedDB from "./lib/idb";
import ApiLongpoll from "./lib/longpoll";
import ApiCache from "./lib/cache";
import ApiError from "./lib/error";

import { ApiMethodResponse, ApiStartType } from "./types";
import { initApiCache } from "./common";

type APIListnersStores = {
    authError: Function[];
    idbError: Function[];
    lpError: Function[];
}
interface APIListners extends APIListnersStores {
    add: (store: keyof APIListnersStores, fn: Function) => void;
    trigger: (store: keyof APIListnersStores, data?: any) => void;
}
export const APIListners: APIListners = {
    add: function(store, fn) {
        this[store].push(fn);
    },
    trigger: function(store, data) {
        this[store].map(fn => fn(data));
    },
    authError: [], idbError: [], lpError: []
}

var working: boolean = false;
export const ApiMethods = {
    auth: ApiAuth,
    dialogs: ApiDialogs,
    messages: ApiMessages,
    users: ApiUsers,

    invoke: function(method: string, body: object, callback?: (response: ApiMethodResponse, ...args: any[]) => any): Promise<ApiMethodResponse> {
        const context = this;
        return new Promise(function(__resolve__) {
            const resolve: (...args: any[]) => void = callback || __resolve__;
            if (!method || !body) return resolve(new ApiError());

            const [ namespace, realMethod ] = method.split(".").slice(0, 2) as [ string, string ];
            // @ts-ignore
            const currentNamespace = context[namespace];
            if (!currentNamespace || !realMethod) return resolve(new ApiError(400, `This method does not exist! (${method})`));

            // @ts-ignore
            body.access_token = body.access_token || ApiCache.get().private.access_token || undefined;
            return currentNamespace[realMethod](body, resolve);
        });
    }
}

export const ApiStart: ApiStartType = function({
    mode = "ModeDefault",
    login,
    password,
    hash,
    firstname,
    surname
}) {
    return new Promise(async resolve => {
        await initApiCache();

        return ApiMethods.invoke("auth.verify", {
            access_token: ApiCache.get().private.access_token
        }, result => {
            if (result.error) return resolve(new ApiError(403, "AuthError"));

            ApiIndexedDB.open().then(() => {
                ApiLongpoll.start();
                console.log("[API]: API.start completed successfully");
                working = true;

                return resolve(result);
            }).catch(resolve);
        });
    });
}

const API = {
    working,
    addListener: (listner: keyof APIListnersStores, fn: () => void) => APIListners.add(listner, fn),
    
    start: ApiStart,
    method: ApiMethods
}

API.addListener("authError", ApiLongpoll.deactive);

export default API;