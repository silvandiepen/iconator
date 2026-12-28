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
exports.buildHtml = void 0;
const icons_json_1 = __importDefault(require("../icons.json"));
const settings_1 = require("../settings");
const attribute = (value = "") => value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
const buildHtml = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const base = (payload.url || "").replace(/\/+$/, "");
    const path = (payload.destination || payload.output).replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
    const prefix = attribute(`${base}/${path ? path + "/" : ""}`);
    const title = attribute(payload.appName);
    const html = [];
    if ((0, settings_1.includeSet)(payload, "android")) {
        if ((0, settings_1.includeMeta)(payload, "android"))
            html.push(`<link rel="manifest" href="${prefix}manifest.json">`);
        html.push('<meta name="mobile-web-app-capable" content="yes">', `<meta name="theme-color" content="${attribute(payload.themeColor)}">`, `<meta name="application-name" content="${title}">`);
    }
    if ((0, settings_1.includeSet)(payload, "appleIcon")) {
        for (const { width, height, name } of icons_json_1.default.appleIcon) {
            const size = `${width}x${height}`;
            if (name === `apple-touch-icon-${size}.png`) {
                html.push(`<link rel="apple-touch-icon" sizes="${size}" href="${prefix}${name}">`);
            }
        }
        html.push('<meta name="apple-mobile-web-app-capable" content="yes">', `<meta name="apple-mobile-web-app-status-bar-style" content="${attribute(payload.appleStatusBarStyle)}">`, `<meta name="apple-mobile-web-app-title" content="${title}">`);
    }
    if ((0, settings_1.includeSet)(payload, "appleStartup")) {
        for (const { width, height, name, devicePxRatio, orientation } of icons_json_1.default.appleStartup) {
            const w = Math.min(width, height) / devicePxRatio;
            const h = Math.max(width, height) / devicePxRatio;
            html.push(`<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${devicePxRatio}) and (orientation: ${orientation})" href="${prefix}${name}">`);
        }
    }
    if ((0, settings_1.includeSet)(payload, "coast")) {
        html.push(`<link rel="icon" type="image/png" sizes="228x228" href="${prefix}coast-228x228.png">`);
    }
    if ((0, settings_1.includeSet)(payload, "favicons")) {
        html.push(`<link rel="shortcut icon" href="${prefix}favicon.ico">`);
        for (const { width, height, name } of icons_json_1.default.favicons) {
            if (name.endsWith(".png")) {
                html.push(`<link rel="icon" type="image/png" sizes="${width}x${height}" href="${prefix}${name}">`);
            }
        }
    }
    if ((0, settings_1.includeSet)(payload, "windows")) {
        html.push(`<meta name="msapplication-TileColor" content="${attribute(payload.color)}">`, `<meta name="msapplication-TileImage" content="${prefix}mstile-144x144.png">`);
        if ((0, settings_1.includeMeta)(payload, "windows")) {
            html.push(`<meta name="msapplication-config" content="${prefix}browserconfig.xml">`);
        }
    }
    if ((0, settings_1.includeMeta)(payload, "yandex")) {
        html.push(`<link rel="yandex-tableau-widget" href="${prefix}yandex-browser-manifest.json">`);
    }
    return Object.assign(Object.assign({}, payload), { html });
});
exports.buildHtml = buildHtml;
//# sourceMappingURL=html.js.map