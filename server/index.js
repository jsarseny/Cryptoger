import fs from "fs";
import path from "path";
import server from "http";
import express from "express";

import API from "./src/api/index.js";
import Log from "./modules/Log.js";

(async function Server() {
    "use strict";

    const App = express();
    const Config = {
        protocol: "http",
        host: "localhost",
        port: 3000,

        getUrl(withPort) {
            var realHost = this.host === "0.0.0.0" ? "localhost" : this.host;
            return `${this.protocol}://${realHost}${withPort && `:${this.port}` || ""}/`;
        }
    }

    const Router = async () => {
        App.use("/web", express.static("../client/dist"));

        App.use(express.json({ limit: "1024mb" }));
        App.use(express.urlencoded({ extended: true, limit: "1024mb" }));

        App.use((request, response, next) => {
            try {
                decodeURIComponent(request.path);
            } catch (err) {
                const meta = new Object({
                    code: 404,
                    url: request.url,
                    relevant: "/web"
                }).createQuery();

                return response.redirect("/error?" + meta);
            }

            return next();
        });

        App.use("*", function(request, response, next) {
            if (request.headers["content-length"] > 3.2e+7) return response.status(400).send("Request too long");

            return next();
        });

        App.use("/api", API.route);
        App.use("/api", (request, response) => {
            const meta = new Object({
                code: 400,
                url: request.url,
                relevant: "/web"
            }).createQuery();

            return response.redirect("/error?" + meta);
        });

        App.get("/", (request, response) => response.redirect("/web/"));
        App.get("/web", (request, response) => response.sendFile(path.resolve("../client/dist/index.html")));

        App.get(/^\/upload\/(profile\/)?/, function(request, response, next) {
            if (request.url.split("/").length > 3 && !/^\/upload\/profile\//.test(request.url)) return next();
            if (request.url.split("/").length > 4 && /^\/upload\/profile\//.test(request.url)) return next();
            request.url = path.resolve("." + request.url);
            if (!fs.existsSync(request.url)) return response.status(404).send("404");

            return response.sendFile(request.url);
        });

        App.get("/feedback", (request, response) => response.sendFile(path.resolve("./static/feedback.html")));
        App.get("/error", (request, response) => response.sendFile(path.resolve("./static/error.html")));

        // Custom Express Error Handler
        App.use((error, request, response, next) => {
            console.log(error.stack);

            const meta = new Object({
                code: 500,
                url: request.url,
                relevant: "/web"
            }).createQuery();

            return response.redirect("/error?" + meta);
        });
    
        App.get("*", (request, response) => {
            const meta = new Object({
                code: 404,
                url: request.url,
                relevant: "/web"
            }).createQuery();
            response.redirect("/error?" + meta);
        });

        App.all("*", (req, res) => res.status(404).send("404 | Not Found"));
    
        process.on("SIGINT", () => {
            Log.global("[server.js]: Shutting down...");

            API.shutdown();

            Log.global("[server.js]: Successful disconnect");
            process.exit();
        });
        
        server.Server(App).listen(Config.port, Config.host, () => {
            Log.global(`[server.js]: Root gateway: ${Config.getUrl(true)}`);
        });
    }

    API.start({}).then(Router);
})();

Object.prototype.createQuery = function() {
    var source = this, parts = [];
    Object.keys(this).forEach(function(key) {
        return parts.push(`${key}=${source[key]}`);
    });

    return parts.join("&");
}
String.prototype.hash = function(string, seed) {
    var hval = !seed ? 0x811c9dc5 : seed;
    for (var i = 0, l = this.length; i < l; i++) {
        hval ^= this.charCodeAt(i);
        hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
    }
    if (string) return ("0000000" + (hval >>> 0).toString(16)).substr(-8);
    return hval >>> 0;
}
String.prototype.getCookieParsedObject = function() {
    var cookie = {}
    this.split("; ").forEach(function(item) {
        var arr = item.split("=");
        return cookie[arr[0]] = arr[1];
    });
    return cookie;
}