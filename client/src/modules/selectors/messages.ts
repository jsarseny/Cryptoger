import API from "../../api";
import ApiCache from "../../api/lib/cache";
import { ApiMessage } from "../../api/types";

export const selectMessageId = async (messageId: string): Promise<ApiMessage | null> => {
    const message = await API.method.invoke("messages.getId", { messageId });

    if (!message || message.error || !message.response) return null;

    return message.response as ApiMessage;
}

export const selectDialogMessages = async (dialogId: number): Promise<ApiMessage[]> => {
    const messages = await API.method.invoke("dialogs.getMessages", { dialogId });

    if (
        !messages 
        || messages.error 
        || !messages.response
    ) return [];

    return messages.response as ApiMessage[];
}

export const selectDialogForwardMessage = async (dialogId: number): Promise<ApiMessage> => {
    const dialogMessages = await selectDialogMessages(dialogId);

    return dialogMessages[0] || null;
}

export const selectLastOwnMessage = async (dialogId: number): Promise<ApiMessage | null> => {
    const dialogMessages = await selectDialogMessages(dialogId);
    const selfId = ApiCache.get().private.userId;

    var ownMessages = dialogMessages.filter(msg => msg.from === selfId);
    
    return ownMessages[0] || null;
}