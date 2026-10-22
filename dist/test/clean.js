"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanup = void 0;
const rimraf_1 = require("rimraf");
const cleanup = (folder) => {
    (0, rimraf_1.rimrafSync)(folder);
};
exports.cleanup = cleanup;
(0, exports.cleanup)("../../temp");
//# sourceMappingURL=clean.js.map