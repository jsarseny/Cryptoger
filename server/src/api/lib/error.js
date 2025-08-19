import ApiLog from "./log.js";
import ApiStatus from "./status.js";

const ApiError = function(
    code, 
    msg, 
    options = {}
) {
    if (options.print) ApiLog.print(options.print);

    this.error = {
        error_code: code || 400,
        error_msg: msg || ApiStatus[code] || "Invalid Request",
        ...options.fields
    }
}

export default ApiError;