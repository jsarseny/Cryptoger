/**
 * (C) Arseny Kornilov 
 * API Server-Side v1.0.0
 * Include The Application Programming Interface Secure (APIS);
 * 
 * Copyright (C) Cryptoger.org 2021
*/

import ApiLog from "./lib/log.js";
import ApiRoute from "./lib/route.js";
import MongoDBClient from "./mongodb/index.js";

var Mongo;
MongoDBClient.onconnect((Latest) => Mongo = Latest);

export default {
    async start({ mongoUrl }) {
        await MongoDBClient.connect({
            url: mongoUrl, 
            importCollection: [ "Users", "System" ],
            options: {}
        });

        return ApiLog.print("API module launched");
    },

    shutdown() {
        Mongo.client.close();
        ApiLog.print("API module shutdown");

        return 200;
    },

    route: ApiRoute
}