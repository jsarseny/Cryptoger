import getRandomValues from "get-random-values";
import ApiAuth from "./auth.js";
import MongoDB from "../mongodb/index.js";
import ApiError from "../lib/error.js";
import ApiLog from "../lib/log.js";
import requiredFields from "../lib/requiredFields.js";

export const uuid = function() {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => {
        return (c ^ getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16);
    });
}

export const hashText = function(text, parseString) {
    text = String(text);
    var hval = 0x811c9dc5;
    for (var i = 0, l = text.length; i < l; i++) {
        hval ^= text.charCodeAt(i);
        hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
    }
    if (parseString) return ("0000000" + (hval >>> 0).toString(16)).substr(-8);
    return hval >>> 0;
}

export const UserPrivateFields = [ "_id", "private" ];
export const createPublicUser = function(users) {
    var parser = (user) => {
        user.publicKey = `-----BEGIN PUBLIC KEY-----\n${user.private.publicKey}\n-----END PUBLIC KEY-----`;
        UserPrivateFields.forEach(field => delete user[field]);
        return user;
    }
    users = Array.isArray(users) 
    ? users.map(parser)
    : parser(users);

    return users;
}

var Mongo = null;
MongoDB.onconnect(Latest => Mongo = Latest);

const ApiUsers = {
    // Advanced Users Method
    get(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "userIds" ])) return callback(new ApiError());
        if ("string" === typeof body.userIds) body.userIds = body.userIds.split(",");

        const userIds = (
            Array.isArray(body.userIds) 
            && body.userIds 
            || [ body.userIds ]
        ).slice(0, 1000)
        .map(id => Number.parseFloat(id));

        return new Promise(resolve => {
            return Mongo.Users.find({ 
                id: { $in: userIds }
            }).toArray((error, users) => {
                if (!users) return resolve(null);
                if (error) {
                    ApiLog.print(new ApiError(500, error));
                    return resolve(null);
                }

                return resolve(createPublicUser(users));
            });
        }).then(response => callback({
            response,
            error: false
        })).catch(error => {
            ApiLog.print(new ApiError(500, error));
            return callback(new ApiError(500));
        });
    },

    async search(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "query" ]) || !body.query) return callback(new ApiError());
        var { query, count, offset } = body;

        query = query.trim();
        const queryRegexp = new RegExp(query.replace(/[\^|\$|\.|\*|\+|\?|\=|\!|\:|\|\\|\/|\(|\)|\[|\]|\{|\}]/ig, "\\$&"), "ig");
        const searchPattern = /^@/.test(query)
        ? { username: { $regex: queryRegexp } }
        : { fullname: { $regex: queryRegexp } };

        const users = await Mongo.Users
            .find(searchPattern)
            .skip(offset || 0)
            .limit(count < 512 && count || 25).toArray();
            
        const responseUsers = users && users.sort((a, b) => Number(a.verify) > Number(b.verify) ? -1 : 1);

        return callback({
            error: false,
            response: !responseUsers ? [] : createPublicUser(responseUsers)
        }); 
    },

    edit(body = {}, callback) {
        if (!requiredFields(body, [ 
            "access_token", "photo", "fullname",
            "description", "username" 
        ])) return callback(new ApiError());

        return callback({
            error: false,
            response: body
        });
    },

    // Secondary Users Methods
    testUsername(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "username" ])) return callback(new ApiError());
        const setValid = (valid) => ({
            error: false,
            response: {
                valid: valid
            }
        });

        return ApiAuth.verify(body, verify => {
            if (verify.error || !verify.response) return callback(new ApiError());

            if (!/^@/g.test(body.username)) return callback(setValid(false));
            const username = body.username.replace(/^@/i, "").trim();
    
            if (
                !/^[a-zA-Z0-9_]*$/ig.test(username)
                || username.length < 5 
                || username.length > 15
            ) return callback(setValid(false));
            
            return Mongo.Users.findOne({ username: body.username }, (error, result) => {
                if (error) {
                    ApiLog.print(new ApiError(500, error));
                    return callback(new ApiError(500));
                }

                if (result && result.id !== verify.response.userId) return callback(setValid(false));
                return callback(setValid(true));
            });
        });

    },

    getPublicKey(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "userId" ])) return callback(new ApiError());

        return Mongo.Users.findOne({ id: body.userId }, (error, user) => {
            if (error) {
                ApiLog.print(new ApiError(500, error));
                return callback(new ApiError(500));
            } else if (!user) return callback(new ApiError(400, "User with this userId does not exist"));

            var { publicKey } = user.private.publicKey;
            if (publicKey) publicKey = `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`;

            return callback({
                error: false,
                response: publicKey || null
            });
        });
    },

    setPublicKey(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "publicKey" ])) return callback(new ApiError());
        if (
            "string" !== typeof body.publicKey 
            || !/-----BEGIN [^-]+-----([A-Za-z0-9+\/=\s]+)-----END [^-]+-----/.test(body.publicKey)
        ) return callback(new ApiError());

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const publicKey = String(body.publicKey).replace(/\n/g, "").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g, "");
            return Mongo.Users.findOneAndUpdate(
                { id: verify.response.userId },
                { $set: { "private.publicKey": publicKey } },
                function(err) {
                    if (err) {
                        ApiLog.print("Failed to call users.setPublicKey", err);
                        return callback(new ApiError(500));
                    }

                    return callback({
                        error: false,
                        response: 200
                    });
                }
            );
        });
    }
}

export default ApiUsers;