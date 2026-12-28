import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Jimp } from "jimp";
import { createFolder, loadSourceImage, processIcon } from "./icons";
import { settings } from "../__mock__";
import iconator from "../index";

let output: string;
beforeEach(async () => {
  output = await mkdtemp(join(tmpdir(), "iconator-icons-"));
});
afterEach(async () => {
  await rm(output, { recursive: true, force: true });
});

describe("Icons", () => {
  it("creates nested folders idempotently", async () => {
    const target = join(output, "deep", "folder");
    await createFolder(target);
    await createFolder(target);
    expect(await readdir(target)).toEqual([]);
  });

  it("rejects a path occupied by a file", async () => {
    const path = join(output, "file");
    await writeFile(path, "file");
    await expect(createFolder(path)).rejects.toThrow();
  });

  it("loads the fixture at its original resolution", async () => {
    const image = await loadSourceImage(settings.input);
    expect([image.width, image.height]).toEqual([1000, 1000]);
  });

  it.each([false, true])("centres a tiny non-square image, transparent=%s", async (transparent) => {
    const image = new Jimp({ width: 4, height: 2, color: 0xff000080 });
    const original = Buffer.from(image.bitmap.data);
    await processIcon(image, {
      name: "test.png", width: 8, height: 8, rotate: false, mask: false, transparent,
    }, { ...settings, output });
    const data = await readFile(join(output, "test.png"));
    const result = await Jimp.read(data);
    expect([result.width, result.height]).toEqual([8, 8]);
    expect(result.getPixelColor(0, 1)).toBe(transparent ? 0 : 0xffffffff);
    expect(result.getPixelColor(7, 6)).toBe(transparent ? 0 : 0xffffffff);
    expect(result.getPixelColor(2, 2)).toBe(transparent ? 0xff000080 : 0xff7f7fff);
    expect(result.getPixelColor(2, 5)).toBe(result.getPixelColor(2, 2));
    expect(image.bitmap.data).toEqual(original);
  });

  it("returns only generated files and links, without metadata or stale output", async () => {
    const config = { ...settings, output, destination: "icons", sets: ["favicons"] };
    const result = await iconator(config);
    const files = (await readdir(output)).sort();
    expect(files).toEqual(["favicon-16x16.png", "favicon-32x32.png", "favicon-48x48.png", "favicon.ico"]);
    expect(result.icons.map((icon) => icon.name).sort()).toEqual(files);
    expect(result.html.map((line) => line.match(/href="\/icons\/([^"]+)"/)?.[1]).sort()).toEqual(files);
    expect(result.settings.input).toBe(settings.input);
    expect(result.settings.output).toBe(output);
  });

  it("fails before writing output for invalid sets, conflicting metadata or unreadable input", async () => {
    const config = { ...settings, output };
    await expect(iconator({ ...config, sets: ["unknown"] })).rejects.toThrow("sets");
    await expect(iconator({ ...config, meta: ["none", "windows"] })).rejects.toThrow("meta");
    await expect(iconator({ ...config, input: join(output, "absent") })).rejects.toThrow();
    expect(await readdir(output)).toEqual([]);
  });
});
