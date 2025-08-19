import API from "../../api";
import { useReadonly } from "../../api/lib/idb";
import { ApiDialog, ApiIDBDialog, ApiMessage } from "../../api/types";
import { selectDialogId, selectExtendedDialogs } from "../selectors/dialogs";
import { selectMessageId } from "../selectors/messages";

export const sendMessage = async (to: number, content: ApiMessage["content"]): Promise<ApiMessage | null> => {
    const callApi = await API.method.invoke("messages.send", {
        to,
        content
    });

    if (callApi.error) return null;

    return callApi.response.message as ApiMessage;
}

export const deleteMessage = async (messageIds: ApiMessage["id"][], isLocal?: boolean): Promise<boolean> => {
    const message = await selectMessageId(messageIds[0]);

    if (!message) return false;

    const dialogId = message.dialogId;
    const callApi = await API.method.invoke("messages.delete", {
        messageIds,
        dialogId,
        isLocal
    });

    return Boolean(callApi.error);
}

export const editMessage = async (messageId: string, content: ApiMessage["content"], isLocal = false): Promise<ApiMessage | null> => {
    const message = await selectMessageId(messageId);

    if (!message) return null;

    content = {
        ...content,
        embeddedId: content.embeddedId || message.content.embeddedId,
        attachments: content.attachments || message.content.attachments,
        text: content.text || message.content.text
    }

    const dialogId = message.dialogId;
    const callApi = await API.method.invoke("messages.edit", {
        editableId: message.id,
        content,
        to: dialogId,
        isLocal
    });

    if (callApi.error) return null;

    return callApi.response as ApiMessage;
}

export const setActivityStatus = async (dialogId: number, type: ApiDialog["activity"]) => {
    const callApi = await API.method.invoke("messages.setActivity", {
        type,
        to: dialogId
    });

    return callApi;
}

export function searchMessages(query: string, extended: true, count?: number, offset?: number, ): Promise<ApiDialog[]>;
export function searchMessages(query: string, extended: false | undefined, count?: number, offset?: number, ): Promise<ApiMessage[]>;
export function searchMessages(query: string, extended?: boolean, count?: number, offset?: number) {
    const searchFor = "text";
    offset = offset || 0;
    count = offset + (count || 25);
    
    return new Promise(async resolve => {
        const store = useReadonly("messages");
        if (!store) return resolve([]);

        const messages: ApiMessage[] = await store.getAll();
        if (!messages || !messages.length) return resolve([]);

        var result = messages
        .filter(msg => new RegExp(query, "ig").test(msg.content[searchFor]))
        .slice(offset, count);

        var extendedResult: ApiDialog[] = [];
        if (extended) {
            let unique_ids: number[] = [];
            let dialogs: ApiIDBDialog[] = [];

            result.forEach(msg => {
                if (!unique_ids.includes(msg.from)) unique_ids.push(msg.from);
            });

            for (let i = 0; i < unique_ids.length; i++) {
                let call = await selectDialogId(unique_ids[i]);

                if (call) dialogs.push(call);
            }

            var extendedDialogs = await selectExtendedDialogs(dialogs);

            result.forEach(res => {
                var current = extendedDialogs.find(item => item.id == res.from);

                if (!current) return;

                extendedResult.push({
                    ...current,
                    forward_message: res
                })
            });
        }

        return resolve(
            extended ? extendedResult : result
        );
    });
}