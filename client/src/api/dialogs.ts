import API from ".";
import ApiCache from "./lib/cache";
import ApiError from "./lib/error"
import ApiLongpoll, { LongpollEvent } from "./lib/longpoll";
import requiredFields from "./lib/requiredFields";

import { buildRequest, createUUID } from "./common";
import { useReadonly, useReadwrite } from "./lib/idb";
import { ApiIDBDialog, ApiMessage, Dialogs } from "./types"

const ApiDialogs: Dialogs = {
    getId(body, callback) {
        if (!requiredFields(body, [ "dialogId" ])) return callback(new ApiError());

        const read = useReadonly("dialogs");
        if (!read) return callback({ error: false, response: null });

        const dialog = read.get(body.dialogId);
        return callback({
            error: false,
            response: dialog || null
        });
    },

    async create(body, callback) {
        if (!requiredFields(body, [ "userId" ])) return callback(new ApiError());

        const read = useReadonly("dialogs");
        if (!read) return callback(new ApiError(403));
        
        const storeDialog = await read.get(body.userId);
        if (storeDialog) return callback({ error: false, response: storeDialog });

        const readwrite = useReadwrite();
        const IDBDialog: ApiIDBDialog = {
            id: body.userId,
            unread: []
        }
    
        await readwrite.add("dialogs", IDBDialog);
        return callback({
            error: false,
            response: IDBDialog
        });
    },

    async getMessages(body, callback) {
        if (!requiredFields(body, [ "dialogId" ])) return callback(new ApiError());
        const { dialogId } = body;

        const readonly = useReadonly("messages");
        if (!readonly) return callback(new ApiError(404, "Dialog is not exists!"));

        const messages: ApiMessage[] = await readonly.getAll();
        const sorted = messages
        .filter(message => message.dialogId == dialogId)
        .sort((a, b) => a.time > b.time ? -1 : 1);

        return callback({
            error: false,
            response: sorted
        });
    },

    async readMessages(body, callback) {
        if (!requiredFields(body, [ "dialogId", "messageIds" ])) return callback(new ApiError());
        const { dialogId, messageIds, deleteAll } = body;

        const read = useReadonly("dialogs");
        const readwrite = useReadwrite();

        if (!read) return callback(new ApiError());

        const IDBDialog: ApiIDBDialog = await read.get(dialogId);
        const unread: string[] = [];

        if (!deleteAll) IDBDialog.unread.forEach(id => {
            if (!messageIds.includes(id) ) unread.push(id);
        });

        if (IDBDialog.unread.length !== unread.length) {
            readwrite.put("dialogs", {
                ...IDBDialog,
                unread
            });
        }

        return callback({
            error: false,
            response: 200
        });
    },
    
    async delete(body, callback) {
        if (!requiredFields(body, [ "dialogId", "isLocal" ])) return callback(new ApiError());
        const { dialogId, isLocal } = body;

        const readwrite = useReadwrite()
        const dialogMessages = await API.method.invoke("dialogs.getMessages", { dialogId });

        if (!dialogMessages.error && dialogMessages.response.length) {
            dialogMessages.response.forEach((msg: ApiMessage) => {
                readwrite.delete("messages", msg.id);
            });
        }

        readwrite.delete("dialogs", dialogId);

        if (isLocal) return callback({ error: false, response: 200 });

        const res = await buildRequest("messages.deleteDialog", {
            to: dialogId,
            access_token: ApiCache.c.private.access_token
        });

        if (res.error || !res.response) return callback(res);

        return callback({
            error: false,
            response: 200
        });
    },

    installMessage(body, callback) {
        if (!body.message) return callback(new ApiError());

        var { dialogId, message } = body;
        dialogId = dialogId || message.dialogId;

        return this.create({ userId: dialogId }, async result => {
            const dialog = result.response as ApiIDBDialog;

            const readwrite = useReadwrite();
            const isOwnMessage = message.from === ApiCache.get().private.userId;

            await Promise.all([
                readwrite.put("messages", message),
                readwrite.put("dialogs", {
                    ...dialog,
                    unread: isOwnMessage ? dialog.unread : dialog.unread.concat(message.id)
                })
            ]);

            return callback({
                error: false,
                response: {
                    dialog,
                    message
                }
            });
        });
    },

    installLocalMessage(body, callback) {
        if (!body.to || !body.content) return callback(new ApiError());

        return this.installMessage({ message: {
            id: `LOCALID_${body.to}_${createUUID()}`,
            dialogId: body.to,
            status: 0,
            time: Date.now(),
            from: ApiCache.c.private.userId || -1,
            to: body.to,
            content: body.content,
            editedTime: null
        }}, callback);
    },
}

export default ApiDialogs;

// Handle API Dialogs Events
const handleEventError = (event: LongpollEvent, err: Error | unknown) => {
    return console.error(`[API]: [dialogs] Failed to handle ${event.type}\n Event:`, event, "\n Error:", err);
}

ApiLongpoll.onEvent("messages.deleteDialog", event => {
    const from: number = event.event.from;

    try {
        ApiDialogs.delete({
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