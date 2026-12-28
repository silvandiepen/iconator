"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.buildIcons = exports.processIcon = exports.loadSourceImage = exports.createFolder = void 0;
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const jimp_1 = require("jimp");
const js_png_1 = __importStar(require("@jimp/js-png"));
const png_to_ico_1 = __importDefault(require("png-to-ico"));
const icons_json_1 = __importDefault(require("../icons.json"));
const settings_1 = require("../settings");
const encoder = (0, js_png_1.default)();
const createFolder = (folder) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, promises_1.mkdir)(folder, { recursive: true });
});
exports.createFolder = createFolder;
const loadSourceImage = (input) => jimp_1.Jimp.read(input);
exports.loadSourceImage = loadSourceImage;
// Match Jimp's source-over-white arithmetic and byte truncation. Every possible
// channel/alpha pair fits in a 64 KiB table shared by all opaque canvases.
const overWhite = Buffer.alloc(256 * 256);
for (let alpha = 0; alpha < 256; alpha++) {
    const a = alpha / 255;
    for (let c = 0; c < 256; c++) {
        overWhite[alpha * 256 + c] = ((c / 255 * a + (1 - a)) / (1 + a - a)) * 255;
    }
}
const encodeCanvas = (image, icon) => {
    const { width, height, transparent } = icon;
    const x = Math.floor((width - image.width) / 2);
    const y = Math.floor((height - image.height) / 2);
    const color = transparent ? js_png_1.PNGColorType.COLOR_ALPHA : js_png_1.PNGColorType.COLOR;
    let data;
    if (transparent && width === image.width && height === image.height) {
        data = image.data;
    }
    else if (transparent) {
        data = Buffer.alloc(width * height * 4);
        const stride = image.width * 4;
        for (let row = 0; row < image.height; row++) {
            image.data.copy(data, ((row + y) * width + x) * 4, row * stride, (row + 1) * stride);
        }
    }
    else {
        // Build RGB directly. The PNG must have no alpha channel, even for padded rows.
        data = Buffer.alloc(width * height * 3, 255);
        let src = 0;
        for (let row = 0; row < image.height; row++) {
            let dest = ((row + y) * width + x) * 3;
            for (let col = 0; col < image.width; col++, src += 4) {
                const offset = image.data[src + 3] * 256;
                data[dest++] = overWhite[offset + image.data[src]];
                data[dest++] = overWhite[offset + image.data[src + 1]];
                data[dest++] = overWhite[offset + image.data[src + 2]];
            }
        }
    }
    // One lossless filter avoids trying every PNG filter on every row.
    return encoder.encode({ data, width, height }, {
        filterType: js_png_1.PNGFilterType.SUB,
        deflateStrategy: 0,
        deflateLevel: 6,
        colorType: color,
        inputColorType: color,
        inputHasAlpha: transparent,
    });
};
const render = (source, icons, payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // Group by the actual fitted dimensions. Portrait and landscape variants
    // can reuse one resample. Release its pixels before processing the next group.
    const groups = new Map();
    const containers = new Map();
    const add = (target) => {
        const { width, height, rotate } = target.icon;
        const scale = Math.min(width / source.width, height / source.height);
        const key = [Math.round(source.width * scale), Math.round(source.height * scale), rotate].join("/");
        if (!groups.has(key))
            groups.set(key, []);
        groups.get(key).push(target);
    };
    for (const icon of icons) {
        if (icon.name.endsWith(".ico") && ((_a = icon.sizes) === null || _a === void 0 ? void 0 : _a.length)) {
            const frames = [];
            containers.set(icon.name, frames);
            icon.sizes.forEach((size, index) => add({ icon: Object.assign(Object.assign({}, icon), size), frames, index }));
        }
        else {
            add({ icon });
        }
    }
    const write = (name, data) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b;
        yield (0, promises_1.writeFile)((0, node_path_1.join)(payload.output, name), data);
        if (!((_a = payload.logging) === null || _a === void 0 ? void 0 : _a.includes("silent")) && !((_b = payload.logging) === null || _b === void 0 ? void 0 : _b.includes("minimal"))) {
            console.log(name);
        }
    });
    yield (0, exports.createFolder)(payload.output);
    for (const targets of groups.values()) {
        const { width, height, rotate } = targets[0].icon;
        // Jimp resize replaces the bitmap data. Reuse the read-only input buffer
        // instead of duplicating all the source pixels for each scale.
        const fitted = new jimp_1.Jimp(Object.assign({}, source.bitmap));
        if (rotate)
            fitted.rotate(rotate);
        fitted.scaleToFit({ w: width, h: height });
        const encoded = new Map();
        for (const { icon, frames, index } of targets) {
            const key = [icon.width, icon.height, icon.transparent].join("/");
            if (!encoded.has(key))
                encoded.set(key, encodeCanvas(fitted.bitmap, icon));
            const data = encoded.get(key);
            if (frames)
                frames[index] = data;
            else
                yield write(icon.name, icon.name.endsWith(".ico") ? yield (0, png_to_ico_1.default)(data) : data);
        }
    }
    for (const [name, frames] of containers)
        yield write(name, yield (0, png_to_ico_1.default)(frames));
});
const processIcon = (image, icon, payload) => render(image, [icon], payload);
exports.processIcon = processIcon;
const buildIcons = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const icons = [];
    for (const [group, list] of Object.entries(icons_json_1.default)) {
        if (!(0, settings_1.includeSet)(payload, group))
            continue;
        if (!((_a = payload.logging) === null || _a === void 0 ? void 0 : _a.includes("silent")))
            console.log(group);
        icons.push(...list);
    }
    if (icons.length)
        yield render(yield (0, exports.loadSourceImage)(payload.input), icons, payload);
    return Object.assign(Object.assign({}, payload), { icons });
});
exports.buildIcons = buildIcons;
//# sourceMappingURL=icons.js.map