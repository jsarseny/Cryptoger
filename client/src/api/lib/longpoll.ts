import { APIListners } from "..";
import { createUUID, encryptForServer } from "../common";
import { ApiGatewayRoot } from "../types";
import ApiCache, { setApiStatistic } from "./cache";

export interface LongpollEvent {
    type: string;
    event: any;
}
interface LongpollInternal {
    working: boolean;
    gateway: string;
    apislp_gateway: string;
    eventListeners: {
        [key: string]: Function[];
    }
}
interface ApiLongpoll {
    /** 
     * 0: stopped/disabled; 
     * 200: enabled w/o errors; 
     * 300: has errors 
    */
    status: 0 | 200 | 300;
    onEvent: (eventName: string, fn: (event: LongpollEvent) => void) => void;

    start: () => void;
    deactive: () => void;
    loop: () => void;
}

const __internal: LongpollInternal = {
    working: false,
    gateway: ApiGatewayRoot + "/longpoll",
    apislp_gateway: ApiGatewayRoot + "/apislp",

    eventListeners: {}
}

const handleEvents = (events: any[]) => {
    return events.forEach((event: LongpollEvent) => {
        const handlers = __internal.eventListeners[event.type];
        if (!handlers) return console.warn(`[API]: [longpoll] No handlers provided for "${event.type}" event`, event);

        return handlers.forEach(fn => fn(event));
    });
}

const ApiLongpoll: ApiLongpoll = {
    status: 0,
    onEvent: (eventName, fn) => (__internal.eventListeners[eventName] = __internal.eventListeners[eventName] || []).push(fn),

    start: function() {
        if (__internal.working) return;
        console.log("[API]: Longpoll enabled");
        this.status = 200;
        __internal.working = true;

        return this.loop();
    },
    deactive: function() {
        if (!__internal.working) return;
        console.warn("[API]: [longpoll] Longpoll temporarily stopped");

        return __internal.working = false;
    },

    loop: function loop() {
        if (!__internal.working) return;

        const ApiLongpoll = this;
        const data = {
            url: __internal.gateway,
            body: {
                wait: 25,
                subscribeId: [],
                guid: createUUID(),
                access_token: ApiCache.get().private.access_token
            }
        }

        const Request = new XMLHttpRequest();
        const handleError = function(error: Error | unknown) {
            console.warn("[API Error]: [longpoll] unexpected error:", error);
            APIListners.trigger("lpError", error);
            ApiLongpoll.status = 300;
            return self.setTimeout(() => ApiLongpoll.loop(), 3000);
        }

        try {
            Request.open("post", __internal.apislp_gateway, true);
            Request.setRequestHeader("Content-type", "application/json; charset=utf-8");
            Request.responseType = "json";

            const payload = encryptForServer({ data })
            Request.send(JSON.stringify(payload));
            ApiLongpoll.status = 200;
            Request.onload = function() {
                const { response } = this;
                if (!response) return handleError(this);
                if (
                    response.error 
                    && response.error.error_code === 1337
                ) return APIListners.trigger("authError");
                if (response.error) return handleError(response);

                if (!response.error && response.events) handleEvents(response.events);

                ApiLongpoll.status = 200;
                return ApiLongpoll.loop();
            }
            Request.onerror = event => handleError(event);
        } catch (err) {
            handleError(err);
        } finally {
            setApiStatistic("requests", 1);
        }
    }
}

export default ApiLongpoll;