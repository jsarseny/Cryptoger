import ApiAuth from "./auth.js";
import ApiUsers from "./users.js";
import ApiMessages from "./messages.js";
import ApiError from "../lib/error.js";
import ApiLog from "../lib/log.js";

export const ApiMethodsNamespaces = {
    auth: ApiAuth,
    users: ApiUsers,
    messages: ApiMessages
}

// ApiMethods
export default {
    ...ApiMethodsNamespaces,

    invoke(method, body, callback) {
        const ApiMethods = this;

        return new Promise(resolve => {
            const response = callback instanceof Function ? callback : resolve;

            if (!method || !body) return response(new ApiError());

            const [ namespace, methodName ] = method.split(".");

            if (
                !namespace
                || !Object.keys(ApiMethodsNamespaces).includes(namespace)
                || !ApiMethods[namespace]
                || !methodName
                || !ApiMethods[namespace][methodName]
                || !(ApiMethods[namespace][methodName] instanceof Function)
            ) return response(new ApiError(400, `Method "${method}" does not exist!`));
            
            try {
                return ApiMethods[namespace][methodName](body, response);
            } catch (exception) {
                ApiLog.print("Failed to ApiMethods.invoke:", exception);
                return response(new ApiError());
            }
        });
    }
}