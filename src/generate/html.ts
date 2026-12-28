import { Payload } from "../types";
import iconData from "../icons.json";
import { includeSet, includeMeta } from "../settings";

const attribute = (value = "") => value
  .replace(/&/g, "&amp;")
  .replace(/"/g, "&quot;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

export const buildHtml = async (payload: Payload): Promise<Payload> => {
  const base = (payload.url || "").replace(/\/+$/, "");
  const path = (payload.destination || payload.output).replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const prefix = attribute(`${base}/${path ? path + "/" : ""}`);
  const title = attribute(payload.appName);
  const html: string[] = [];

  if (includeSet(payload, "android")) {
    if (includeMeta(payload, "android")) html.push(`<link rel="manifest" href="${prefix}manifest.json">`);
    html.push(
      '<meta name="mobile-web-app-capable" content="yes">',
      `<meta name="theme-color" content="${attribute(payload.themeColor)}">`,
      `<meta name="application-name" content="${title}">`
    );
  }
  if (includeSet(payload, "appleIcon")) {
    for (const { width, height, name } of iconData.appleIcon) {
      const size = `${width}x${height}`;
      if (name === `apple-touch-icon-${size}.png`) {
        html.push(`<link rel="apple-touch-icon" sizes="${size}" href="${prefix}${name}">`);
      }
    }
    html.push(
      '<meta name="apple-mobile-web-app-capable" content="yes">',
      `<meta name="apple-mobile-web-app-status-bar-style" content="${attribute(payload.appleStatusBarStyle)}">`,
      `<meta name="apple-mobile-web-app-title" content="${title}">`
    );
  }
  if (includeSet(payload, "appleStartup")) {
    for (const { width, height, name, devicePxRatio, orientation } of iconData.appleStartup) {
      const w = Math.min(width, height) / devicePxRatio;
      const h = Math.max(width, height) / devicePxRatio;
      html.push(`<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${devicePxRatio}) and (orientation: ${orientation})" href="${prefix}${name}">`);
    }
  }
  if (includeSet(payload, "coast")) {
    html.push(`<link rel="icon" type="image/png" sizes="228x228" href="${prefix}coast-228x228.png">`);
  }
  if (includeSet(payload, "favicons")) {
    html.push(`<link rel="shortcut icon" href="${prefix}favicon.ico">`);
    for (const { width, height, name } of iconData.favicons) {
      if (name.endsWith(".png")) {
        html.push(`<link rel="icon" type="image/png" sizes="${width}x${height}" href="${prefix}${name}">`);
      }
    }
  }
  if (includeSet(payload, "windows")) {
    html.push(
      `<meta name="msapplication-TileColor" content="${attribute(payload.color)}">`,
      `<meta name="msapplication-TileImage" content="${prefix}mstile-144x144.png">`
    );
    if (includeMeta(payload, "windows")) {
      html.push(`<meta name="msapplication-config" content="${prefix}browserconfig.xml">`);
    }
  }
  if (includeMeta(payload, "yandex")) {
    html.push(`<link rel="yandex-tableau-widget" href="${prefix}yandex-browser-manifest.json">`);
  }
  return { ...payload, html };
};
