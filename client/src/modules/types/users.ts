import { ApiUser } from "../../api/types";

export type selectorSelf = () => Promise<ApiUser>;

export type commonSearchUser = (query: string, count?: number, offset?: number) => Promise<ApiUser[]>;

export type commonIsValidUsername = (username: string) => Promise<boolean>;

export type commonEditSelf = (
    photo: string,
    fullname: string,
    description: string,
    username: string
) => Promise<ApiUser>;