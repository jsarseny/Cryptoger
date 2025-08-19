import API from "../../api"
import ApiCache from "../../api/lib/cache";
import { ApiUser } from "../../api/types";
import { selectorSelf } from "../types/users";


export async function selectUser(userIds: number): Promise<ApiUser>;
export async function selectUser(userIds: number[]): Promise<ApiUser[]>;
export async function selectUser(userIds: number | number[]) {
    const User = await API.method.invoke("users.get", {
        access_token: ApiCache.get().private.access_token,
        userIds: userIds || null
    });
    
    if (User.error) return null;
    return Array.isArray(userIds) ? User.response : User.response[0];
}

export const selectSelf: selectorSelf = function() {
    return new Promise(async resolve => {
        return resolve(await selectUser(ApiCache.get().private.userId || 0));
    });
}