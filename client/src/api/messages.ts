import API from ".";
import ApiDialogs from "./dialogs";
import ApiCache, { setApiStatistic } from "./lib/cache";
import ApiError from "./lib/error";
import requiredFields from "./lib/requiredFields";
import ApiLongpoll, { LongpollEvent } from "./lib/longpoll";
import { useReadonly, useReadwrite } from "./lib/idb";
import { BinaryData, hashText } from "./lib/crypto";
import { ApiIDBDialog, ApiMessage, Messages } from "./types";

import { 
    buildRequest, 
    createUUID, 
    decryptFromUser, 
    encryptForUser 
} from "./common";

const ApiMessages: Messages = {
    async send(body, callback) {
        if (!requiredFields(body, [ "to", "content" ])) return callback(new ApiError());
        
        const { to, content } = body;
        //const localMessage = await API.method.invoke("dialogs.installLocalMessage", { to, content });

        const saltContent = {
            ...content,
            randomId: Number(hashText(createUUID()))
        }
        const encryptContent = await encryptForUser(to, saltContent);
        
        return buildRequest("messages.send", {
            to,
            content: encryptContent,
            access_token: ApiCache.c.private.access_token
        }).then(res => {
            if (res.error || !res.response) return callback(res);
            const { messageId, messageTime, senderId, receiverId } = res.response;

            const buildedMessage: ApiMessage = {
                id: messageId,
                to: receiverId,
                status: 1,
                from: senderId,
                time: messageTime,
                dialogId: receiverId,
                content: saltContent,
                editedTime: null
            }

            setApiStatistic("messages", 1);
            return ApiDialogs.installMessage({
                dialogId: receiverId,
                message: buildedMessage
            }, callback);
        });
    },

    async getId(body, callback) {
        if (!requiredFields(body, [ "messageId" ])) return callback(new ApiError());
        
        const readonly = useReadonly("messages");
        if (!readonly) return callback({ error: false, response: null });

        const message = await readonly.get(body.messageId);

        return callback({
            error: false,
            response: message || null
        });
    },

    async delete(body, callback) {
        if (!requiredFields(body, [ "messageIds", "dialogId", "isLocal" ])) return callback(new ApiError());

        const { messageIds, dialogId, isLocal } = body;

        const readwrite = useReadwrite();

        messageIds.forEach(id => {
            readwrite.delete("messages", id);
        });

        ApiDialogs.readMessages({ dialogId, messageIds }, console.log);

        if (isLocal) return callback({ error: false, response: 200 });

        const res = await buildRequest("messages.delete", {
            messageIds,
            to: dialogId,
            access_token: ApiCache.c.private.access_token
        });

        if (res.error || !res.response) return callback(res);
        return callback({
            error: false,
            response: 200
        });
    },

    async edit(body, callback) {
        if (!requiredFields(body, [ "editableId", "to", "content", "isLocal" ])) return callback(new ApiError());
        const { editableId, to, content, isLocal } = body;

        if (!isLocal) {
            let from = ApiCache.get().private.userId!;

            let authorId = editableId.split(".")[0];
            if (authorId !== String(from)) return callback(new ApiError());
        }

        this.getId({ messageId: editableId }, async original => {
            if (original.error || !original.response) return callback(new ApiError());

            const saltContent = {
                ...content,
                randomId: Number(hashText(createUUID()))
            }
    
            const buildedMessage: ApiMessage = {
                ...original.response,
                content: saltContent,
                editedTime: +new Date()
            }
    
            ApiDialogs.installMessage({
                dialogId: to,
                message: buildedMessage
            }, () => void 0);
    
            if (isLocal) return callback({ error: false, response: buildedMessage });
    
            const encryptContent = await encryptForUser(to, saltContent);
            
            buildRequest("messages.edit", {
                to,
                editableId,
                content: encryptContent,
                access_token: ApiCache.get().private.access_token
            }).then(() => {
                callback({
                    error: false,
                    response: buildedMessage
                });
            });
        });
    },

    setActivity(body, callback) { 
        if (!requiredFields(body, [ "to", "type" ])) return callback(new ApiError());
        const { to, type } = body;

        buildRequest("messages.setActivity", {
            to,
            type,
            access_token: ApiCache.get().private.access_token
        }).then(callback);
    }
}

export default ApiMessages;

// Handle API Messages Events
const handleEventError = (event: LongpollEvent, err: Error | unknown) => {
    return console.error(`[API]: [messages] Failed to handle ${event.type}\n Event:`, event, "\n Error:", err);
}

ApiLongpoll.onEvent("messages.send", async event => {
    const { id, time, from, to, content }: {
        id: string;
        time: number;
        from: number;
        to: number;
        content: BinaryData;
    } = event.event;

    try {
        const source = await decryptFromUser(from, content);

        return ApiDialogs.installMessage({
            dialogId: from,
            message: {
                id,
                status: null,
                time,
                from,
                to,
                editedTime: null,
                dialogId: from,
                content: source
            }
        }, response => {
            if (response.error) handleEventError(event, response.error);

            return 200;
        });
    } catch (err) {
        handleEventError(event, err);
    }
});

ApiLongpoll.onEvent("messages.delete", async event => {
    const { messageIds, from }: {
        messageIds: string[];
        from: number;
    } = event.event;

    try {
        return ApiMessages.delete({
            messageIds,
            dialogId: from,
            isLocal: true
        }, response => {
            if (response.error) handleEventError(event, response.error);

            return 200;
        });
    } catch (err) {
        handleEventError(event, err);
    }
});

ApiLongpoll.onEvent("messages.edit", event => {
    const { editableId, from, content }: {
        editableId: string;
        from: number;
        content: BinaryData;
    } = event.event;

    try {
        ApiMessages.getId({ messageId: editableId }, async original => {
            if (original.error || !original.response) return;

            const source = await decryptFromUser(from, content) as ApiMessage["content"];

            return ApiMessages.edit({
                content: source,
                editableId,
                isLocal: true,
                to: from
            }, response => {
                if (response.error) handleEventError(event, response.error);
    
                return 200;
            });
        });
    } catch (err) {
        handleEventError(event, err);
    }
});