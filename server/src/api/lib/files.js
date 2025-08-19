import fs from "fs";
import { hashText, uuid } from "../method/users.js";
import ApiError from "./error.js";
import requiredFields from "./requiredFields.js";

export const existFile = function(path) {
    return fs.existsSync(path);
}

const buildFilename = function(file, path = "./") {
    const filename = hashText(uuid(), true) + (file.split(".") || [ "jpg" ]).pop();
    const pathname = path + filename;

    if (fs.existsSync(pathname)) return buildFilename(file, path);
    return filename;
}

export default function loadFile(file, params) {
    return new Promise(function(resolve) {
        if (!file || !requiredFields(file, [
            "lastModified", "name", 
            "size", "type"
        ])) return resolve(new ApiError());

        try {
            var { path, filename } = params;
            if (!filename || existFile(path + filename)) filename = buildFilename(); 

            var fullpath = path + filename;
            return fs.writeFile(fullpath, err => {
                if (err) return resolve(new ApiError(500, err));

                return resolve({
                    error: false,
                    response: {
                        filename,
                        fullpath
                    }
                });
            });
        } catch (ex) {
            return resolve(new ApiError());
        }
    });
}