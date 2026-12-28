import { defaultSettings, validateSettings } from "./settings";
import { buildIcons, buildHtml, buildMetaFiles } from "./generate";
import { Payload, Output } from "./types";

const { version } = require("../package.json");

const buildIconator = async (config: Partial<Payload> = {}): Promise<Output> => {
  const start = Date.now();
  const payload = { ...defaultSettings, ...config };
  validateSettings(payload);

  const silent = payload.logging.includes("silent");
  const standalone = !silent && !payload.logging.includes("inline");
  if (standalone) console.log(`Iconator ${version}`);
  if (!silent && (payload.debug || payload.logging.includes("debug"))) {
    console.log(payload);
  }

  const images = await buildIcons(payload);
  const files = await buildMetaFiles(images);
  const { icons, html } = await buildHtml(files);

  if (standalone) console.log(`Done in ${((Date.now() - start) / 1000).toFixed(1)}s`);
  const {
    input, output, destination, color, themeColor, appleStatusBarStyle,
    appName, appDeveloper, appDeveloperUrl, appDescription, url,
  } = payload;
  return {
    settings: {
      input, output, destination, color, themeColor, appleStatusBarStyle,
      appName, appDeveloper, appDeveloperUrl, appDescription, url,
    },
    icons,
    html,
  };
};

export default buildIconator;
// Support both native ESM default imports and existing require("iconator").default users.
module.exports = Object.assign(buildIconator, { default: buildIconator });
