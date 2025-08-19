export type ApiCacheScheme = {
    version: number;
    server: {
        publicKey: string | null;
        publicKeySize: number | null;
        offsetTime: number | null;
    }
    private: {
        authorized: boolean;
        access_token: string | null;
        userId: number | null;
        publicKey: string | null;
        privateKey: string | null;
    },
    // Local statistic of API usage
    statistic: {
        requests: number;
        messages: number;
        media: number;
    }
}

export const ApiCacheVersion = 1;
const INITIAL_STATE: ApiCacheScheme = {
    version: ApiCacheVersion,
    server: {
        publicKey: null,
        publicKeySize: 0,
        offsetTime: 0
    },
    private: {
        authorized: false,
        access_token: null,
        userId: null,
        publicKey: null,
        privateKey: null
    },
    statistic: {
        requests: 0,
        messages: 0,
        media: 0
    }
}

const ApiCache = {
    install: function setup(preset?: ApiCacheScheme): ApiCacheScheme {
        const store = preset || INITIAL_STATE;
        localStorage.setItem("api", JSON.stringify(store));

        return store;
    },

    get: function get() {
        var storedCache = JSON.parse(localStorage.getItem("api") || "null") as ApiCacheScheme;
        if (!storedCache) storedCache = this.install();
        if (storedCache.version !== ApiCacheVersion) {
            const versionUpdate = updateVersion(storedCache);

            storedCache = this.install(versionUpdate);
        }

        return storedCache;
    },

    // Compact proxy for ApiCache.get function
    get c(): ApiCacheScheme {
        return this.get();
    },

    set: function set(callback: (prev: ApiCacheScheme) => ApiCacheScheme) {
        const previus = this.get();
        const newValue = callback(previus);

        localStorage.setItem("api", JSON.stringify(newValue));
        return newValue;
    }
}

export default ApiCache;

const updateVersion = (previus: ApiCacheScheme): ApiCacheScheme => {
    return {
        ...INITIAL_STATE,
        server: {
            ...INITIAL_STATE.server,
            ...previus.server
        },
        private: {
            ...INITIAL_STATE.private,
            ...previus.private
        }
    }
}

export const setApiStatistic = (field: keyof ApiCacheScheme["statistic"], value: number) => {
    return ApiCache.set(prev => ({
        ...prev,
        statistic: {
            ...prev.statistic,
            [field]: prev.statistic[field] + value
        }
    })).statistic;
}