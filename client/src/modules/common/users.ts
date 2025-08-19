import API from "../../api";
import ApiCache from "../../api/lib/cache";
import { commonEditSelf, commonIsValidUsername, commonSearchUser } from "../types/users";

export const searchUsers: commonSearchUser = function(query, count, offset) {
    return new Promise(function(resolve) {
        return API.method.invoke("users.search", {
            query, count, offset,
            access_token: ApiCache.get().private.access_token
        }).then(result => {
            if (result.error) return resolve([]);
            // @ts-ignore
            return resolve(result.response);
        })
    });
}

export const isValidUsername: commonIsValidUsername = function(username) {
    return new Promise(function(resolve) {
        return API.method.invoke("users.testUsername", {
            username,
            access_token: ApiCache.get().private.access_token
        }).then(result => {
            if (result.error || !result.response) return resolve(false);
            if (result.response && !result.response.valid) return resolve(false);
            
            return resolve(true);
        });
    });
}

export const editSelf: commonEditSelf = function(
    photo,
    fullname,
    description,
    username
) {
    return new Promise(function(resolve) {

    });
}