import API from "../../api";
import { ApiDialog, ApiIDBDialog } from "../../api/types";
import Storage from "../../utils/storage";
import { selectDialogForwardMessage } from "./messages";
import { selectUser } from "./users";

export const selectDialogId = async (dialogId: number): Promise<ApiIDBDialog | null> => {
    const call = await API.method.invoke("dialogs.getId", { dialogId });
    if (call.error || !call.response) return null;

    return call.response as ApiIDBDialog;
}

export const selectExtendedDialogs = (dialogs: ApiIDBDialog[]): Promise<ApiDialog[]> => {
    return new Promise(async resolve => {
        if (!dialogs || dialogs.length < 1) return resolve([]);

        const userIds = dialogs.map(dialog => dialog.id);
        const profiles = await selectUser(userIds);
        const dialogSettings = Storage.get().dialogs;

        const response: ApiDialog[] = [];

        const send = () => {
            if (!response) return resolve([]);

            const sorted = response.sort((a, b) => {
                var time1 = a.forward_message && a.forward_message.time || 0;
                var time2 = b.forward_message && b.forward_message.time || 0;

                return time1 > time2 ? -1 : 1;
            });

            return resolve(sorted);
        } 

        dialogs.map(async (dialog, i, arr) => {
            var currentDialog = dialogSettings.find(d => d.id == dialog.id);

            response.push({
                ...dialog,
                profile: profiles?.find(profile => profile.id === dialog.id)!,
                pinned: currentDialog?.pinned || false,
                notifications: currentDialog?.notifications || false,
                unreadMark: currentDialog?.unreadMark || false,
                activity: null,
                forward_message: await selectDialogForwardMessage(dialog.id)
            });

            if (i == arr.length - 1) return send();
        });
    });
}