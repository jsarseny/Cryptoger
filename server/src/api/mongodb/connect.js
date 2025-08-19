import MongoDBNative from "mongodb";
import ApiLog from "../lib/log.js";

var MongoClient, Mongo = {};
var isConnected = false;

var connectListners = [];

export default {
    onconnect: function(func) {
        if (!(func instanceof Function)) return;
        
        connectListners.push(func);
    },
    async connect({
        url = "mongodb://0.0.0.0:27017/",
        importCollection = [],
        options = { 
            useNewUrlParser: true, 
            useUnifiedTopology: true
        }
    }) {
        if (isConnected) throw new Error("MongoDB is already work");

        MongoClient = new MongoDBNative.MongoClient(url, options);
    
        const client = await MongoClient.connect();

        if (!client) throw new Error(client);
        
        const DataBase = client.db("Chat");
        isConnected = true;

        const collections = [];
        importCollection.map(name => collections[name] = DataBase.collection(name) || null);

        Mongo = {
            ...collections,
            client: client
        }

        connectListners.map(func => func(Mongo));

        return Mongo;
    }
}

/**
 * Request to MongoDB (deprecated)
 * @deprecated
 */
export const MongoDBRequest = function({
    collection = "Users",
    method = "findOne",
    query = {},
    set,
    callback
}) {
    if (!isConnected) return ApiLog.print("Can`t call methods while MongoDB is not connected!");
    if (callback && !(callback instanceof Function)) callback = () => void 0;
    return new Promise(function(resolve, reject) {
        if (set) set = { $set: set }
        try {
            return Mongo[collection][method](query, set, function(err, result) {
                const currentResponse = callback || resolve;
                return currentResponse(err, result);
            });
        } catch (error) {
            const currentReject = callback || reject;
            return currentReject(error);
        }
    });
}