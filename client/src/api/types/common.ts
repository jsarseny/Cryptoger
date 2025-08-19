import { ApiErrorType } from "../lib/error";

export const ApiGateway: string = "/api/method/";
export const ApiGatewayRoot: string = "/api";

export type ApiMethodBody = {
    [ key: string ]: any;
}
export type ApiAccessToken = {
    access_token: string;
}

export type ApiMethodCallback = (...args: any[]) => void;

export type ApiMethodResponse = {
    error: false;
    response: {
        [ key: string ]: any;
    }
} | {
    error: ApiErrorType
}

export type ApiStartType = (options: {
    mode: "ModeDefault" | "ModeLoginWait" | "ModeRegistrationWait";
    login?: string;
    password?: string;
    hash?: string;
    firstname?: string;
    surname?: string;
}) => Promise<ApiMethodResponse>;