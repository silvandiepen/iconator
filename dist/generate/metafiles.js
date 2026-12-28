"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMetaFiles = void 0;
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const xml_js_1 = require("xml-js");
const settings_1 = require("../settings");
const files_json_1 = __importDefault(require("../files.json"));
const buildMetaFiles = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const tokens = {
        "{{color}}": payload.color,
        "{{themeColor}}": payload.themeColor,
        "{{appName}}": payload.appName,
        "{{appDescription}}": payload.appDescription,
        "{{appDeveloper}}": payload.appDeveloper,
        "{{appDeveloperUrl}}": payload.appDeveloperUrl,
        "{{manifestName}}": payload.appName || "Favicons",
        "{{manifestDescription}}": payload.appDescription || "Favicons",
    };
    for (const [category, files] of Object.entries(files_json_1.default)) {
        if (!(0, settings_1.includeMeta)(payload, category))
            continue;
        yield (0, promises_1.mkdir)(payload.output, { recursive: true });
        for (const [filename, template] of Object.entries(files)) {
            // Fill in values before serialization so quotes and control characters
            // in application metadata cannot break either file format.
            const json = JSON.stringify(template, (_, value) => typeof value === "string" && Object.prototype.hasOwnProperty.call(tokens, value)
                ? tokens[value]
                : value);
            const content = filename.endsWith(".xml")
                ? (0, xml_js_1.js2xml)(JSON.parse(json), { compact: true, spaces: 4 })
                : json;
            yield (0, promises_1.writeFile)((0, node_path_1.join)(payload.output, filename), content);
            if (!((_a = payload.logging) === null || _a === void 0 ? void 0 : _a.includes("silent")) && !((_b = payload.logging) === null || _b === void 0 ? void 0 : _b.includes("minimal"))) {
                console.log(filename);
            }
        }
    }
    return payload;
});
exports.buildMetaFiles = buildMetaFiles;
//# sourceMappingURL=metafiles.js.map