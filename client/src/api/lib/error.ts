export type ApiErrorType = {
    error_code: number,
    error_msg: string
}

export default class ApiError {
    error: ApiErrorType

    constructor(code?: number, msg?: string) {
        this.error = {
            error_code: code || 400,
            error_msg: msg || "Bad request!"
        }
    }
};