import API from "../../api";
import ApiCache from "../../api/lib/cache";
import { ApiMethodResponse } from "../../api/types";
import { 
    commonAuthLogin, 
    commonAuthRegistration, 
    commonAuthVerify 
} from "../types/auth";

export const verifyAuth: commonAuthVerify = function() {
    return new Promise(function(resolve) {
        return API.method.invoke("auth.verify", {
            access_token: ApiCache.get().private.access_token
        }, function(result: ApiMethodResponse) {
            if (result.error || !result.response) return resolve(false);
            if (result.response.userId) return resolve(true);
        });
    });
}
export const login: commonAuthLogin = function({ login, password }) {
    return new Promise(function(resolve) {
        return API.method.invoke("auth.login", {
            login: login,
            password: password
        }, function(result: ApiMethodResponse) {
            return resolve(result);
        });
    });
}
export const registration: commonAuthRegistration = function({
    login,
    password,
    hash,
    firstname,
    surname
}) {
    return new Promise(function(resolve) {
        return API.method.invoke("auth.registration", {
            login,
            password,
            hash,
            firstname,
            surname
        }, function(result: ApiMethodResponse) {
            if (result.error || !result.response) return resolve(false);
            if (result.response.access_token) return resolve(true);
        });
    });
}