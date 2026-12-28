"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.settings = exports.validateSettings = exports.includeMeta = exports.includeSet = exports.defaultSettings = void 0;
const yargs_1 = __importDefault(require("yargs/yargs"));
const icons_json_1 = __importDefault(require("./icons.json"));
const files_json_1 = __importDefault(require("./files.json"));
exports.defaultSettings = {
    input: "assets/favicon.png",
    output: "img/favicons",
    destination: "",
    debug: false,
    logging: [],
    sets: [],
    meta: [],
    color: "white",
    themeColor: "white",
    appleStatusBarStyle: "default",
    appName: "",
    appDeveloper: "",
    appDeveloperUrl: "",
    appDescription: "",
    url: "",
};
const includeSet = (payload, group) => { var _a; return !((_a = payload.sets) === null || _a === void 0 ? void 0 : _a.length) || payload.sets.includes(group); };
exports.includeSet = includeSet;
const includeMeta = (payload, group) => { var _a; return (0, exports.includeSet)(payload, group) && (!((_a = payload.meta) === null || _a === void 0 ? void 0 : _a.length) || payload.meta.includes(group)); };
exports.includeMeta = includeMeta;
const validateSettings = (payload) => {
    for (const key of ["input", "output"]) {
        if (typeof payload[key] !== "string" || !payload[key].trim()) {
            throw new Error(`Expected a non-empty ${key} path`);
        }
    }
    const options = {
        sets: Object.keys(icons_json_1.default),
        meta: [...Object.keys(files_json_1.default), "none"],
        logging: ["silent", "inline", "minimal", "debug"],
    };
    for (const key of ["sets", "meta", "logging"]) {
        const values = payload[key];
        if (!Array.isArray(values) || values.some((value) => !options[key].includes(value))) {
            throw new Error(`Invalid ${key}. Choose from ${options[key].join(", ")}`);
        }
    }
    if (payload.meta.includes("none") && payload.meta.length > 1) {
        throw new Error('Use "none" alone to disable metadata');
    }
};
exports.validateSettings = validateSettings;
// Only the CLI parses process arguments. Embedding Iconator must not consume
// another tool's flags or call process.exit() from a programmatic build.
const settings = (args = process.argv.slice(2)) => {
    const string = { type: "string", requiresArg: true };
    const list = Object.assign(Object.assign({}, string), { array: true });
    const parsed = (0, yargs_1.default)(args)
        .scriptName("iconator")
        .strict()
        .parserConfiguration({ "strip-aliased": true, "strip-dashed": true })
        .options({
        input: Object.assign(Object.assign({}, string), { alias: "i" }),
        output: Object.assign(Object.assign({}, string), { alias: "o" }),
        destination: Object.assign(Object.assign({}, string), { alias: "d" }),
        color: Object.assign(Object.assign({}, string), { alias: "c" }),
        themeColor: string,
        appleStatusBarStyle: string,
        sets: Object.assign(Object.assign({}, list), { choices: Object.keys(icons_json_1.default) }),
        meta: Object.assign(Object.assign({}, list), { choices: [...Object.keys(files_json_1.default), "none"] }),
        debug: { type: "boolean" },
        appName: string,
        appDeveloper: string,
        appDeveloperUrl: string,
        appDescription: string,
        logging: list,
        url: string,
    })
        .parseSync();
    const { _, $0 } = parsed, values = __rest(parsed, ["_", "$0"]);
    return Object.assign(Object.assign({}, exports.defaultSettings), values);
};
exports.settings = settings;
//# sourceMappingURL=settings.js.map