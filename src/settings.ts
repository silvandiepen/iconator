import yargs from "yargs/yargs";
import { Payload } from "./types";
import iconGroups from "./icons.json";
import metaGroups from "./files.json";

export const defaultSettings: Payload = {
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

export const includeSet = (payload: Payload, group: string): boolean =>
  !payload.sets?.length || payload.sets.includes(group);

export const includeMeta = (payload: Payload, group: string): boolean =>
  includeSet(payload, group) && (!payload.meta?.length || payload.meta.includes(group));

export const validateSettings = (payload: Payload): void => {
  for (const key of ["input", "output"] as const) {
    if (typeof payload[key] !== "string" || !payload[key].trim()) {
      throw new Error(`Expected a non-empty ${key} path`);
    }
  }
  const options = {
    sets: Object.keys(iconGroups),
    meta: [...Object.keys(metaGroups), "none"],
    logging: ["silent", "inline", "minimal", "debug"],
  };
  for (const key of ["sets", "meta", "logging"] as const) {
    const values = payload[key];
    if (!Array.isArray(values) || values.some((value) => !options[key].includes(value))) {
      throw new Error(`Invalid ${key}. Choose from ${options[key].join(", ")}`);
    }
  }
  if (payload.meta.includes("none") && payload.meta.length > 1) {
    throw new Error('Use "none" alone to disable metadata');
  }
};

// Only the CLI parses process arguments. Embedding Iconator must not consume
// another tool's flags or call process.exit() from a programmatic build.
export const settings = (args = process.argv.slice(2)): Payload => {
  const string = { type: "string", requiresArg: true } as const;
  const list = { ...string, array: true } as const;
  const parsed = yargs(args)
    .scriptName("iconator")
    .strict()
    .parserConfiguration({ "strip-aliased": true, "strip-dashed": true })
    .options({
      input: { ...string, alias: "i" },
      output: { ...string, alias: "o" },
      destination: { ...string, alias: "d" },
      color: { ...string, alias: "c" },
      themeColor: string,
      appleStatusBarStyle: string,
      sets: { ...list, choices: Object.keys(iconGroups) },
      meta: { ...list, choices: [...Object.keys(metaGroups), "none"] },
      debug: { type: "boolean" },
      appName: string,
      appDeveloper: string,
      appDeveloperUrl: string,
      appDescription: string,
      logging: list,
      url: string,
    })
    .parseSync();

  const { _, $0, ...values } = parsed;
  return { ...defaultSettings, ...values };
};
