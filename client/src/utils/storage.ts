import { ThemeString } from "../styles/themes";

export type WebStorageSettings = {
    theme: ThemeString;
    lang: string;
    accent: string;
    background: string;
    messageTextSize: number;
    bubbleInterface: boolean;
}

export type WebStorageDialogSettings = {
    id: number;
    notifications: boolean;
    pinned: boolean;
    unreadMark: boolean;
}

export type WebStorageProps = {
    version: string;
    settings: WebStorageSettings;
    dialogs: WebStorageDialogSettings[]
}

interface StorageProps {
    listners: Function[];
    onchange: (fn: (value: WebStorageProps) => void) => void;
    setup: (preset?: WebStorageProps) => WebStorageProps;
    update: (prevent: WebStorageProps) => WebStorageProps;
    get: () => WebStorageProps;
    set: (callback: (prev: WebStorageProps) => WebStorageProps) => WebStorageProps;
}

export const StorageVersion: string = "228.0.0";

export const defaultStorage: WebStorageProps = {
    version: StorageVersion,
    dialogs: [],
    settings: {
        theme: "light",
        lang: "EN",
        accent: "",
        background: "",
        messageTextSize: 16,
        bubbleInterface: true
    }
}

const Storage: StorageProps = {
    listners: [],
    onchange(fn) {
        this.listners.push(fn);
    },

    setup: function setup(preset) {
        const storage = preset || defaultStorage;
        localStorage.setItem("web", JSON.stringify(storage));

        return storage;
    },
    update: function update(prevent: WebStorageProps) {
        return this.setup({
            ...defaultStorage,
            settings: {
                ...defaultStorage.settings,
                ...prevent.settings
            }
        });
    },

    get: function get() {
        var storedCache = JSON.parse(localStorage.getItem("web") || "null") as WebStorageProps;
        if (!storedCache) storedCache = this.setup();
        if (storedCache.version !== StorageVersion) storedCache = this.update(storedCache);

        return storedCache;
    },
    set: function set(callback) {
        const previus = this.get();
        const newValue = callback(previus);

        localStorage.setItem("web", JSON.stringify(newValue));
        this.listners.forEach(fn => fn(newValue));
        return newValue;
    }
}

export default Storage;