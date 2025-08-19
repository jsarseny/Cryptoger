/****************************************************************************
***    The Application Programming Interface Secure Longpoll (APISLP);    ***
*****************************************************************************/

import ApiAuth from "../method/auth.js";
import ApiError from "./error.js";
import requiredFields from "./requiredFields.js";

const Longpoll = {
    listeners: {},
    breackers: {},
    events: {},
    wait: 25,

    send(userId) {
        if (!this.listeners[userId]) return;

        clearTimeout(this.breackers[userId]);
        delete this.breackers[userId];

        this.listeners[userId].map(response => response.json({
            error: false,
            events: this.events[userId] || []  
        }));

        delete this.listeners[userId];
        delete this.events[userId];
    }
}

const APISLP = {
    Middleware(request, response) {
        if (!requiredFields(request.body, [
            "access_token", "wait", "subscribeId"
        ])) return response.json(new ApiError());
        const { access_token, wait, subscribeId } = request.body;

        return ApiAuth.verify({
            access_token,
            Request: request
        }, verify => {
            if (
                verify.error 
                || !verify.response 
                || "number" !== typeof verify.response.userId
            ) return response.json(new ApiError(1337, "Access denied! Invalid access_token!"));

            const waitTimeout = !Number.isNaN(Number(wait)) && wait > 0 && wait <= Longpoll.wait ? wait : Longpoll.wait;
            const userId = verify.response.userId;

            Longpoll.listeners[userId] = Longpoll.listeners[userId] || [];
            Longpoll.listeners[userId].push(response);

            if (Longpoll.events[userId] && Longpoll.events[userId].length > 0) return Longpoll.send(userId);

            Longpoll.breackers[userId] = setTimeout(() => Longpoll.send(userId), waitTimeout * 1000);
        });
    },

    pushEvent(userId, event) {
        Longpoll.events[userId] = Longpoll.events[userId] || [];
        Longpoll.events[userId].push(event);

        if (Longpoll.events[userId].length > 2) return Longpoll.send(userId);

        clearTimeout(Longpoll.breackers[userId]);
        delete Longpoll.breackers[userId];

        return Longpoll.breackers[userId] = setTimeout(() => Longpoll.send(userId), 1);
    },

    pushError(userId, error) {
        if (!Longpoll.listeners[userId] || !(error instanceof ApiError)) return;

        clearTimeout(Longpoll.breackers[userId]);
        delete Longpoll.breackers[userId];

        Longpoll.listeners[userId].map(response => response.json(error));
        delete Longpoll.listeners[userId];
    }
}

export default APISLP;