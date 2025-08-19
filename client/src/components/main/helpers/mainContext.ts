import { RefObject } from "react";
import { Attachment } from "../../middle/helpers/createAttachment";
import { ApiDialog, ApiUser } from "../../../api/types";

export interface MainContext {
    isDialogActive: boolean;
    isRightColumnActive: boolean;
    dialogId: number;
    current: {
        connected: boolean;
        user: ApiUser | null;
        MediaViewer: {
            media: string | null;
            ref: RefObject<HTMLImageElement> | null;
        };
        dialogs: ApiDialog[];
        message: {
            text: string;
            attachments: Attachment[];
        }
    }
}
export interface MainContextDestructor {
    context: MainContext;
    setContext: React.Dispatch<React.SetStateAction<MainContext>>;
}

export const INITIAL_CURRENT_STATE: MainContext["current"] = {
    connected: false,
    user: null,
    dialogs: [],
    MediaViewer: {
        media: null,
        ref: null
    },
    message: {
        text: "",
        attachments: []
    }
}

export const INITIAL_STATE: MainContext = {
    isDialogActive: false,
    isRightColumnActive: false,
    dialogId: 0,
    current: INITIAL_CURRENT_STATE
}

const storeContext: MainContext = JSON.parse(localStorage.getItem("context") || "null");
if (storeContext) storeContext.current = INITIAL_CURRENT_STATE;

const StoredMainContext = storeContext || INITIAL_STATE;
export default StoredMainContext;