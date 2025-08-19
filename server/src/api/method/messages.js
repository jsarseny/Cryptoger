import ApiError from "../lib/error.js";
import APISLP from "../lib/longpoll.js";
import requiredFields from "../lib/requiredFields.js";
import MongoDB from "../mongodb/index.js";
import ApiAuth from "./auth.js";
import { hashText, uuid } from "./users.js";
import { isValidE2EFormat } from "../lib/EndToEnd/index.js";

var Mongo = null;
MongoDB.onconnect((Latest) => Mongo = Latest);

const ApiMessages = {
    send(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "to", "content" ])) return callback(new ApiError());
        if (!isValidE2EFormat(body.content)) return callback(new ApiError());

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const senderId = verify.response.userId;
            const { to, content } = body;
            const { EKM, ERSAK, EKMS } = content;

            if (senderId == to) return callback(new ApiError(400, "Can not send a message to yourself"));

            Mongo.Users.findOne({ id: to }, (err, receiver) => {
                if (err) return callback(new ApiError(500, undefined, { print: err }));
                if (!receiver) return callback(new ApiError(400, "User does not exist or has been deleted"));

                const messageTime = new Date().getTime();
                const messageSuffix = [messageTime,uuid()].map(itr => hashText(itr, true)).join(""); 
                const messageId = `${senderId}.${messageSuffix}`;
                
                APISLP.pushEvent(receiver.id, {
                    type: "messages.send",
                    event: {
                        id: messageId,
                        time: messageTime,
                        from: senderId,
                        to: receiver.id,
                        content: { 
                            EKM, 
                            ERSAK, 
                            EKMS 
                        }
                    }
                });

                return callback({
                    error: false,
                    response: {
                        messageId,
                        messageTime,
                        senderId,
                        receiverId: receiver.id
                    }
                });
            });
        });
    },

    delete(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "to", "messageIds" ])) return callback(new ApiError());

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const senderId = verify.response.userId;
            const { to, messageIds } = body;

            if (senderId == to) return callback(new ApiError(400, "Operation cannot be performed on yourself"));

            return Mongo.Users.findOne({ id: to }, (err, receiver) => {
                if (err) return callback(new ApiError(500, undefined, { print: err }));
                if (!receiver) return callback(new ApiError(400, "User does not exist or has been deleted"));

                const filteredIds = messageIds.filter(id => {
                    let authorId = id.split(".")[0];
                    return authorId == to || authorId == senderId;
                });

                APISLP.pushEvent(receiver.id, {
                    type: "messages.delete",
                    event: {
                        to,
                        from: senderId,
                        messageIds: filteredIds
                    }
                });

                return callback({
                    error: false,
                    response: 200
                });
            });
        });
    },

    edit(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "to", "editableId", "content" ])) return callback(new ApiError());
        if (!isValidE2EFormat(body.content)) return callback(new ApiError());

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const { to, editableId, content } = body;
            const { EKM, ERSAK, EKMS } = content;
            const senderId = verify.response.userId;

            if (senderId == to) return callback(new ApiError(400, "Operation cannot be performed on yourself"));

            return Mongo.Users.findOne({ id: to }, (err, receiver) => {
                if (err) return callback(new ApiError(500, undefined, { print: err }));
                if (!receiver) return callback(new ApiError(400, "User does not exist or has been deleted"));

                let authorId = editableId.split(".")[0];
                if (authorId !== String(senderId)) return callback(new ApiError(400, "Unable to edit another user's message!"));

                APISLP.pushEvent(receiver.id, {
                    type: "messages.edit",
                    event: {
                        to,
                        from: senderId,
                        editableId,
                        editedTime: +new Date(),
                        content: {
                            EKM, ERSAK, EKMS
                        }
                    }
                });

                return callback({
                    error: false,
                    response: {
                        senderId,
                        messageId: editableId,
                        editedTime: +new Date(),
                        receiverId: receiver.id
                    }
                });
            });
        });
    },

    setActivity(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "to", "type" ])) return callback(new ApiError());
        const { type, to } = body;
        const availableTypes = [ "typing" ];

        if (!availableTypes.includes(type)) return callback(new ApiError(400, "This activity type is not available"));

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const senderId = verify.response.userId;

            return Mongo.Users.findOne({ id: to }, (err, receiver) => {
                if (err) return callback(new ApiError(500, undefined, { print: err }));
                if (!receiver) return callback(new ApiError(400, "User does not exist or has been deleted"));
    
                APISLP.pushEvent(receiver.id, {
                    type: "messages.setActivity",
                    event: {
                        to,
                        type,
                        from: senderId,
                    }
                });
    
                return callback({
                    error: false,
                    response: 200
                });
            });
        });
    },

    deleteDialog(body = {}, callback) {
        if (!requiredFields(body, [ "access_token", "to" ])) return callback(new ApiError());

        return ApiAuth.verify({
            access_token: body.access_token,
            Request: body.Request
        }, verify => {
            if (verify.error) return callback(verify);
            if (!verify.response || !verify.response.userId) return callback(new ApiError(403));

            const senderId = verify.response.userId;
            const { to } = body;

            if (senderId == to) return callback(new ApiError(400, "Operation cannot be performed on yourself"));

            return Mongo.Users.findOne({ id: to }, (err, receiver) => {
                if (err) return callback(new ApiError(500, undefined, { print: err }));
                if (!receiver) return callback(new ApiError(400, "User does not exist or has been deleted"));

                APISLP.pushEvent(receiver.id, {
                    type: "messages.deleteDialog",
                    event: {
                        to,
                        from: senderId
                    }
                });

                return callback({
                    error: false,
                    response: 200
                });
            });
        });
    }
}

export default ApiMessages;