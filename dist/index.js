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
Object.defineProperty(exports, "__esModule", { value: true });
const settings_1 = require("./settings");
const generate_1 = require("./generate");
const { version } = require("../package.json");
const buildIconator = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (config = {}) {
    const start = Date.now();
    const payload = Object.assign(Object.assign({}, settings_1.defaultSettings), config);
    (0, settings_1.validateSettings)(payload);
    const silent = payload.logging.includes("silent");
    const standalone = !silent && !payload.logging.includes("inline");
    if (standalone)
        console.log(`Iconator ${version}`);
    if (!silent && (payload.debug || payload.logging.includes("debug"))) {
        console.log(payload);
    }
    const images = yield (0, generate_1.buildIcons)(payload);
    const files = yield (0, generate_1.buildMetaFiles)(images);
    const { icons, html } = yield (0, generate_1.buildHtml)(files);
    if (standalone)
        console.log(`Done in ${((Date.now() - start) / 1000).toFixed(1)}s`);
    const { input, output, destination, color, themeColor, appleStatusBarStyle, appName, appDeveloper, appDeveloperUrl, appDescription, url, } = payload;
    return {
        settings: {
            input, output, destination, color, themeColor, appleStatusBarStyle,
            appName, appDeveloper, appDeveloperUrl, appDescription, url,
        },
        icons,
        html,
    };
});
exports.default = buildIconator;
// Support both native ESM default imports and existing require("iconator").default users.
module.exports = Object.assign(buildIconator, { default: buildIconator });
//# sourceMappingURL=index.js.map