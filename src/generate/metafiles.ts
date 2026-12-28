import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { js2xml } from "xml-js";
import { Payload } from "../types";
import { includeMeta } from "../settings";
import fileData from "../files.json";

export const buildMetaFiles = async (payload: Payload): Promise<Payload> => {
  const tokens: Record<string, string> = {
    "{{color}}": payload.color,
    "{{themeColor}}": payload.themeColor,
    "{{appName}}": payload.appName,
    "{{appDescription}}": payload.appDescription,
    "{{appDeveloper}}": payload.appDeveloper,
    "{{appDeveloperUrl}}": payload.appDeveloperUrl,
    "{{manifestName}}": payload.appName || "Favicons",
    "{{manifestDescription}}": payload.appDescription || "Favicons",
  };

  for (const [category, files] of Object.entries(fileData)) {
    if (!includeMeta(payload, category)) continue;
    await mkdir(payload.output, { recursive: true });
    for (const [filename, template] of Object.entries(files)) {
      // Fill in values before serialization so quotes and control characters
      // in application metadata cannot break either file format.
      const json = JSON.stringify(template, (_, value) =>
        typeof value === "string" && Object.prototype.hasOwnProperty.call(tokens, value)
          ? tokens[value]
          : value
      );
      const content = filename.endsWith(".xml")
        ? js2xml(JSON.parse(json), { compact: true, spaces: 4 })
        : json;
      await writeFile(join(payload.output, filename), content);
      if (!payload.logging?.includes("silent") && !payload.logging?.includes("minimal")) {
        console.log(filename);
      }
    }
  }
  return payload;
};
