export interface ApiMessage {
    id: string;
    status: ApiMessageOutgoingStatus;
    dialogId: number;
    from: number;
    to: number;
    time: number;
    content: ApiMessageContent;
    editedTime: null | number;
}

export interface ApiMessageContent {
    randomId?: number;
    text: string;
    embeddedId: string | null;
    attachments: ApiMessageAttachment;
    entities: ApiMessageEntity[];
}

export type ApiMessageAttachment = any[];

export enum ApiMessageEntityTypes {
    Bold = "MessageEntityBold",
    Italic = "MessageEntityItalic",
    Strike = "MessageEntityStrike",
    TextUrl = "MessageEntityTextUrl",
    Url = 'MessageEntityUrl',
    Underline = "MessageEntityUnderline",
}

export type ApiMessageEntity = {
    type: string;
    offset: number;
    length: number;
    url?: string;
}

export type ApiMessageOutgoingStatus = null | 0 | 1 | 2;