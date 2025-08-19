import { 
    ApiDialog, 
    ApiMessage, 
    ApiMethodBody, 
    ApiAccessToken,
    ApiMethodCallback 
} from ".";

type Method<T> = (body: T, callback: ApiMethodCallback) => void; 

// Auth methods
interface authLogin extends ApiMethodBody {
    login: string;
    password: string;
}
interface authRegistration extends ApiMethodBody {
    login: string;
    password: string;
    hash: string;
    firstname: string;
    surname: string;
}
export interface Auth {
    login: Method<authLogin>; 
    registration: Method<authRegistration>;
    verify: Method<ApiAccessToken>;
}

// Users methods
interface usersGet extends ApiAccessToken {
    userIds: number | number[];
}
interface usersSearch extends ApiAccessToken {
    query: string;
}
interface usersEdit extends ApiAccessToken {
    photo: any;
    fullname: string;
    description: string;
    username: string;
}
interface usersTestUsername extends ApiAccessToken {
    username: string;
}
interface usersSetPublicKey extends ApiAccessToken {
    publicKey: string;
}
export interface Users {
    get: Method<usersGet>;
    search: Method<usersSearch>;
    edit: Method<usersEdit>;
    testUsername: Method<usersTestUsername>;
    setPublicKey: Method<usersSetPublicKey>;
}

// Dialogs methods
interface dialogsGetId {
    dialogId: number;
}
interface dialogsCreate {
    userId: number;
}
interface dialogsGetMessages {
    dialogId: number;
}
interface dialogsInstallMessage {
    dialogId?: ApiDialog["id"];
    message: ApiMessage;
}
interface dialogsReadMessages {
    dialogId: number;
    messageIds: string[];
    deleteAll?: boolean;
}
interface dialogsDelete {
    dialogId: number;
    isLocal: boolean;
}
interface dialogsInstallLocalMessage {
    to: number;
    content: ApiMessage["content"];
}
export interface Dialogs {
    getId: Method<dialogsGetId>
    create: Method<dialogsCreate>;
    getMessages: Method<dialogsGetMessages>;
    readMessages: Method<dialogsReadMessages>;
    delete: Method<dialogsDelete>;
    installLocalMessage: Method<dialogsInstallLocalMessage>;
    installMessage: Method<dialogsInstallMessage>;
}

// Messages methods
interface messagesSend {
    to: number;
    content: ApiMessage["content"];
}
interface messagesGetId {
    messageId: string;
}
interface messagesDelete {
    messageIds: string[];
    dialogId: number;
    isLocal: boolean;
}
interface messagesEdit {
    editableId: string;
    to: number;
    isLocal: boolean;
    content: ApiMessage["content"];
}

interface messagesSetActivity {
    type: "typing";
    to: number;
}

export interface Messages {
    send: Method<messagesSend>;
    getId: Method<messagesGetId>;
    delete: Method<messagesDelete>;
    edit: Method<messagesEdit>;
    setActivity: Method<messagesSetActivity>;
}