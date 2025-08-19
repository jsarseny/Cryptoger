import * as idb from "idb";
import { APIListners } from "..";

export const ApiIDBVersion = 1;

type internal = {
    db: idb.IDBPDatabase | null;
    connectListener: Function[];
    objectStoreListeners: {
        [key: string]: Function[]
    },
    objectStores: string[];
}
const internal: internal  = {
    db: null,
    connectListener: [],
    objectStoreListeners: {},
    objectStores: [ "dialogs", "messages", "users", "media" ]
};

type useReadHook = (storeName: string) => idb.IDBPObjectStore | false;
export const useReadonly: useReadHook = storeName => {
    if (!internal.db) return false;
    const store = internal.db.transaction(storeName).objectStore(storeName);
    
    return store;
}
export const useReadwrite = () => {
    const notify = (storeName: string) => {
        const listners = internal.objectStoreListeners[storeName];
        if (!listners) return;

        return listners.map((fn: Function) => fn());
    }

    return {
        async add(storeName: string, value: any, key?: IDBValidKey | IDBKeyRange | undefined) {
            if (!internal.db) return false;

            return internal.db.add(storeName, value, key).then(() => notify(storeName));
        },
        async put(storeName: string, value: any, key?: IDBValidKey | IDBKeyRange | undefined) {
            if (!internal.db) return false;

            return internal.db.put(storeName, value, key).then(() => notify(storeName));
        },
        async delete(storeName: string, key: IDBValidKey | IDBKeyRange) {
            if (!internal.db) return false;
            
            return internal.db.delete(storeName, key).then(() => notify(storeName));
        }
    }
}

const ApiIndexedDB = {
    onStoreChange: (storeName: string, fn: Function) => (internal.objectStoreListeners[storeName] = internal.objectStoreListeners[storeName] || []).push(fn),

    onconnect: (fn: Function) => internal.connectListener.push(fn),

    open: function() {
        return new Promise(async resolve => {
            internal.db = await idb.openDB("api", ApiIDBVersion, {
                upgrade(db, oldVersion, newVersion, transaction) {
                    internal.objectStores.map(store => {
                        if (db.objectStoreNames.contains(store)) return;
                        return db.createObjectStore(store, { keyPath: "id" });
                    });
                },
                blocked() {
                    APIListners.trigger("idbError");
                },
                blocking() {
                    APIListners.trigger("idbError");
                },
                terminated() {
                    APIListners.trigger("idbError");
                },
            });

            internal.connectListener.map(fn => fn());
            return resolve(internal.db);
        });
    }
}

export default ApiIndexedDB;;