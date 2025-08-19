import requiredFields from "./lib/requiredFields";
import ApiError from "./lib/error";
import ApiIndexedDB, { useReadonly, useReadwrite } from "./lib/idb";
import { ApiIDBUser, ApiUser, Users } from "./types"
import { buildRequest, shouldDelete, shouldUpdate } from "./common";

const ApiUsers: Users = {
    get: function get(body, callback) {
        if (!requiredFields(body, [ "userIds" ])) return callback(new ApiError());
        const fetching = () => buildRequest("users.get", body).then(result => {
            if (!result.error && result.response instanceof Array) {
                const tx = useReadwrite();
                result.response.map((user: ApiUser) => {
                    const extended: ApiIDBUser = {
                        ...user,
                        last_update: +new Date()
                    }
                    return tx.put("users", extended);
                });
            }

            return callback(result);
        });

        if (Array.isArray(body.userIds) && body.userIds.length > 1) return fetching();
        const store = useReadonly("users");
        if (!store) return fetching();

        var storeRequset = Array.isArray(body.userIds) ? body.userIds[0] : body.userIds;

        store.get(storeRequset).then(user => {
            if (!user) return fetching();
            if (shouldUpdate(user.last_update)) return fetching();

            return callback({
                error: false,
                response: [user]
            })
        });
    },
    search: function search(body, callback) {
        if (!requiredFields(body, [ "query" ])) return callback(new ApiError());
        return buildRequest("users.search", body).then(result => {
            return callback(result);
        });
    },
    edit: function edit(body, callback) {
        if (!requiredFields(body, [ 
            "photo", "fullname",
            "description", "username"
        ])) return callback(new ApiError());
        return buildRequest("users.edit", body).then(result => {
            return callback(result);
        });
    },

    testUsername: function testUsername(body, callback) {
        if (!requiredFields(body, [ "username" ])) return callback(new ApiError());
        return buildRequest("users.testUsername", body).then(result => {
            return callback(result);
        });
    },
    setPublicKey: function setPublicKey(body, callback) {
        if (!requiredFields(body, [ "publicKey" ])) return callback(new ApiError());
        return buildRequest("users.setPublicKey", body).then(result => {
            return callback(result);
        });
    },
}

const outdatedUsers = () => {
    const store = useReadonly("users");
    if (!store) return;
    store.getAll().then((users: ApiIDBUser[]) => {
        if (users instanceof Array) {
            return users.map(user => {
                const { id, last_update } = user;
                if (!shouldDelete(last_update)) return;

                return useReadwrite().delete("users", id);
            });
        }
        return false;
    });
}
ApiIndexedDB.onconnect(outdatedUsers);

export default ApiUsers;