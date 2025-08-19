import API from "../../api";
import { useReadonly } from "../../api/lib/idb";
import { ApiDialog, ApiIDBDialog } from "../../api/types";
import { selectExtendedDialogs } from "../selectors/dialogs";

export const searchDialogs = (query: string, count?: number, offset?: number): Promise<ApiDialog[]> => {
    const searchFor = query.startsWith("@") ? "username" : "fullname";
    offset = offset || 0;
    count = offset + (count || 25);
    
    return new Promise(async resolve => {
        const store = useReadonly("dialogs");
        if (!store) return resolve([]);

        const dialogs: ApiIDBDialog[] = await store.getAll();
        if (!dialogs || !dialogs.length) return resolve([]);
        const extendedDialogs = await selectExtendedDialogs(dialogs);

        var result = extendedDialogs
        .filter(dialog => new RegExp(query, "ig").test(dialog.profile[searchFor]))
        .slice(offset, count);

        return resolve(result);
    });
}

export const createDialog = async (userId: number): Promise<ApiIDBDialog | null> => {
    const callApi = await API.method.invoke("dialogs.create", { userId });

    if (callApi.error) return null;
    
    return callApi.response as ApiIDBDialog;
}

export const readMessages = async (dialogId: number, messageIds: string[], deleteAll?: boolean): Promise<boolean> => {
    const callApi = await API.method.invoke("dialogs.readMessages", {
        dialogId,
        messageIds,
        deleteAll
    });

    return Boolean(callApi.error);
}

export const deleteDialog = async (dialogId: number, isLocal: boolean): Promise<boolean> => {
    const callApi = await API.method.invoke("dialogs.delete", {
        dialogId,
        isLocal
    });

    return Boolean(callApi.error);
} 