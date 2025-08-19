import { ApiMessage } from "./messages";
import { ApiUser } from "./users";

export interface ApiIDBDialog {
    id: number;
    unread: string[];
}

export interface ApiDialog extends ApiIDBDialog {
    profile: ApiUser;
    activity: null | "typing";
    pinned: boolean;
    notifications: boolean;
    unreadMark: boolean;
    forward_message: ApiMessage;
}