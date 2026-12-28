import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { xml2js } from "xml-js";
import { buildMetaFiles } from "./metafiles";
import { settings } from "../__mock__";

let output: string;
beforeEach(async () => {
  output = await mkdtemp(join(tmpdir(), "iconator-meta-"));
});
afterEach(async () => {
  await rm(output, { recursive: true, force: true });
});

describe("Metadata", () => {
  it("serializes JSON and XML once, preserving quotes, special characters and developer details", async () => {
    const config = {
      ...settings, output, appName: 'A "name" & $&', appDescription: "Line one\nLine two",
      appDeveloper: "Dev", appDeveloperUrl: "https://example.org",
      color: "A&B<test>", themeColor: "red",
    };
    await buildMetaFiles(config);
    expect(await readdir(output)).toHaveLength(4);
    const read = (name: string) => readFile(join(output, name), "utf8");
    expect(JSON.parse(await read("manifest.json"))).toMatchObject({
      name: config.appName, description: config.appDescription,
      theme_color: "red", background_color: config.color,
    });
    expect(JSON.parse(await read("manifest.webapp"))).toMatchObject({
      name: config.appName, description: config.appDescription,
      developer: { name: "Dev", url: "https://example.org" },
    });
    const xml = xml2js(await read("browserconfig.xml"), { compact: true });
    expect(Object.keys(xml)).toEqual(["browserconfig"]);
    expect(xml.browserconfig.msapplication.tile.TileColor._text).toBe(config.color);
  });

  it("intersects the metadata selection with the generated icon sets", async () => {
    await buildMetaFiles({ ...settings, output, sets: ["android", "favicons"], meta: ["android", "windows"] });
    expect(await readdir(output)).toEqual(["manifest.json"]);
  });

  it("skips all metadata on request", async () => {
    await buildMetaFiles({ ...settings, output, meta: ["none"] });
    expect(await readdir(output)).toEqual([]);
  });
});
