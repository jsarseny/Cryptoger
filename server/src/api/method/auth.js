import * as argon2 from "argon2";
import JWT from "jsonwebtoken";
import crypto from "crypto";

import APISLP from "../lib/longpoll.js";
import MongoDB from "../mongodb/index.js";
import ApiError from "../lib/error.js";
import ApiLog from "../lib/log.js";
import requiredFields from "../lib/requiredFields.js";
import { hashText, uuid } from "./users.js";
import { getKeySize, getPublicKey } from "../lib/EndToEnd/index.js";

var Mongo = null;
MongoDB.onconnect((Latest) => Mongo = Latest);

export const getServerState = () => {
    return {
        timestamp: +new Date(),
        publicKey: getPublicKey(),
        publicKeySize: getKeySize()
    }
}

export const ApiSessions = {
    __internal: {},

    declare(userId, options = {}) {
        let keySize = options.saltSize || 128;
        let timestamp = +new Date();
        const key = crypto.randomBytes(keySize).toString("hex");
        const jwt = JWT.sign({ 
            userId: userId, 
            timestamp: timestamp, 
            ip: options.ip || null 
        }, key);

        const cipher = crypto.createHmac("sha256", key).update(jwt).digest("hex");
        if (this.getByAccessToken(cipher)) return this.declare(userId, options);
        this.__internal[cipher] = {
            userId: userId,
            timestamp: timestamp,
            ip: options.ip || null
        }

        return cipher;
    },

    removeByAccessToken(access_token) {
        if (!this.__internal[access_token]) return false;
        
        delete this.__internal[access_token];
        return true;
    },
    removeByUserId(userId, count) {
        var sessions = this.getByUserId(userId, count);
        sessions.map(token => this.removeByAccessToken(token));

        return true;
    },

    getByAccessToken(access_token) {
        return this.__internal[access_token] || null;
    },

    // Use it for server-side actions only!
    getByUserId(userId, count) {
        let realCount = count !== void 0 && count > -1 ? count : Infinity;
        let result = [];

        Object.entries(this.__internal).forEach(token => {
            if (token[1].userId === userId) return result.push(token[0]);
            return false;
        });
        
        return result.slice(0, realCount);
    }
}

export const ApiInviteCode = {
    get: function get(callback) {
        callback = callback || new Function();
        return Mongo.System.findOne({ name: "access_hash" }, (err, result) => callback(result.value));
    },
    add: function add(hash, count) {
        var hashes = (hash && [ hash ]) || new Array(count || 1).fill(null).map(() => crypto.randomBytes(4).toString("hex"));
        return this.get(function(result) {
            hashes.forEach(hash => (result = result || {})[hash] = 1);
            return Mongo.System.findOneAndUpdate({ name: "access_hash" }, { $set: { value: result }});
        });
    },
    remove: function remove(code) {
        return this.get(function(result) {
            delete result[code];
            return Mongo.System.findOneAndUpdate({ name: "access_hash" }, { $set: { value: result }});
        })
    },
    exists: function exists(code, extended) {
        const ctx = this;
        return new Promise(resolve => {
            return ctx.get(function(result) {
                var response = (exist) => extended ? resolve({
                    exist: exist,
                    invite_codes: result
                }) : resolve(exist);

                if (result[code]) return response(true);
                return response(false);
            });
        });
    },
    use: function(code) {
        const ctx = this;
        return new Promise(async resolve => {
            const currentCode = await this.exists(code, true);
            if (!currentCode.exist) return resolve(new ApiError(400, "This hash code is invalid or has already been used!"));
            ApiLog.print("Invite code has been used:", code);
            ctx.remove(code);

            return resolve({ error: false });
        });
    }
}

const ApiAuth = {
    async registration(body = {}, callback) {
        if (!requiredFields(body, [ 
            "firstname", "surname", "login",
            "password", "hash", "Request"
        ])) return callback(new ApiError());

        const useInviteCode = await ApiInviteCode.use(body.hash);
        if (useInviteCode.error) return callback(useInviteCode);

        const ApiAuth = this;
        return Mongo.Users.findOne(
            { "private.login": body.login },
            async function(err, result) {
                if (err) return callback(new ApiError(500, "Internal Server Error!"), { print: err });
                if (result) return callback(new ApiError(400, "This login is already taken!"));
    
                var userId = hashText(uuid());
                return Mongo.Users.insertOne({
                    fullname: [ body.firstname, body.surname ].join(" "),
                    id: userId,
                    username: `@id${userId}`,
                    online: true,
                    photo: null,
                    verify: false,
                    description: "Bio is not provided",
                    role: "userTypeDefault",
                    private: {
                        login: body.login,
                        password: await argon2.hash(body.password),
                        publicKey: null
                    }
                }, function(err) {
                    if (err) return callback(new ApiError(500, "Internal Server Error!"), { print: err });
                    ApiLog.print("User registered; userId:", userId);
                    return ApiAuth.login(body, callback);
                });
            }
        );
    },

    async login(body = {}, callback) {
        if (!requiredFields(body, [ "login", "password", "Request" ])) return callback(new ApiError());

        const user = await Mongo.Users.findOne({ "private.login": body.login });
        
        if (!user) return callback(new ApiError(400, "User with this login does not exist!"));
        if (!await argon2.verify(user.private.password, body.password)) return callback(new ApiError(400, "Invalid Password!"));
        if (ApiSessions.getByUserId(user.id).length > 0) return callback(new ApiError(403, "User is already authorized!"));
        
        const access_token = ApiSessions.declare(user.id, {
            saltSize: 128,
            ip: body.Request.ip
        });

        await Mongo.Users.findOneAndUpdate({ id: user.id }, { $set: { online: true } });
        ApiLog.print("Session declared for userId:", user.id);
        
        return callback({
            error: false,
            response: {
                ...getServerState(),
                userId: user.id,
                access_token: access_token
            }
        });
    },

    logout(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "Request" ])) return callback(new ApiError());

        return this.verify(body, function(verify) {
            if (verify.error) return callback(verify);

            ApiSessions.removeByUserId(verify.response.userId);
            return Mongo.Users.findOneAndUpdate(
                { id: verify.response.userId }, 
                { $set: { online: false }}, 
                function(err) {
                    if (err) return callback(new ApiError(500)), ApiLog.print(err);
                    ApiLog.print("Session remove for userId:", verify.response.userId);
                    APISLP.pushError(verify.response.userId, new ApiError(1337, "Access denied! Invalid access_token!"));

                    return callback({ 
                        error: false, 
                        response: {}
                    });
                }
            );
        });
    },

    verify(body, callback) {
        if (!requiredFields(body, [ "access_token", "Request" ])) return callback(new ApiError());

        const token = ApiSessions.getByAccessToken(body.access_token);

        if (!token) return callback(new ApiError(1337, "Access denied! Invalid access_token!"));

        return callback({
            error: false,
            response: {
                ...getServerState(),
                userId: token.userId
            }
        });
    }
}

export default ApiAuth;