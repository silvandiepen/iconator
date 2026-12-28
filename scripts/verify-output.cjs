// Exercise the compiled package in plain Node, including the real image codec.
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { mkdtemp, readFile, readdir, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { decode } = require("@jimp/js-png").default();
const { xml2js } = require("xml-js");
const groups = require("../dist/icons.json");
const iconator = require("../dist").default;

test("the complete build matches the reference pixels, ICO frames, manifests and HTML", async (t) => {
  const output = await mkdtemp(join(tmpdir(), "iconator-full-"));
  t.after(() => rm(output, { recursive: true, force: true }));
  const result = await iconator({
    input: join(__dirname, "../src/test/test.png"),
    output,
    destination: "icons",
    logging: ["silent"],
  });
  const icons = Object.values(groups).flat();
  assert.deepEqual(result.icons, icons);
  assert.equal(result.settings.output, output);
  const names = await readdir(output);
  assert.equal(names.length, 62);
  assert.deepEqual(names.sort(), [
    ...icons.map(({ name }) => name),
    "manifest.json", "manifest.webapp", "browserconfig.xml", "yandex-browser-manifest.json",
  ].sort());

  const hash = createHash("sha256");
  const read = (name) => readFile(join(output, name));
  for (const icon of icons) {
    const bytes = await read(icon.name);
    if (icon.name.endsWith(".ico")) {
      assert.equal(bytes.readUInt16LE(2), 1);
      assert.equal(bytes.readUInt16LE(4), icon.sizes.length);
      icon.sizes.forEach(({ width, height }, i) => {
        const entry = 6 + 16 * i;
        assert.equal(bytes[entry], width);
        assert.equal(bytes[entry + 1], height);
        const offset = bytes.readUInt32LE(entry + 12);
        const size = bytes.readUInt32LE(entry + 8);
        assert.ok(offset + size <= bytes.length);
        assert.equal(bytes.readUInt32LE(offset + 4), width);
        // DIB height includes the AND mask.
        assert.equal(bytes.readUInt32LE(offset + 8), height * 2);
      });
      continue;
    }
    const image = decode(bytes);
    assert.equal(image.width, icon.width, icon.name);
    assert.equal(image.height, icon.height, icon.name);
    assert.equal(bytes[25], icon.transparent ? 6 : 2, icon.name);
    hash.update(icon.name);
    hash.update(image.data);
  }
  // Reference: 0.4.0 decoded RGBA, padded centrally with white or transparent
  // pixels to the declared canvas size. PNG compression is deliberately ignored.
  assert.equal(hash.digest("hex"), "591386273e6705d740ce464548b0e4419343beda8d5c990132a34ba852642594");

  const checkRef = (name) => assert.ok(names.includes(name), `Missing target ${name}`);
  for (const { src } of JSON.parse(await read("manifest.json")).icons) checkRef(src);
  for (const src of Object.values(JSON.parse(await read("manifest.webapp")).icons)) checkRef(src);
  checkRef(JSON.parse(await read("yandex-browser-manifest.json")).layout.logo);
  const xml = xml2js((await read("browserconfig.xml")).toString(), { compact: true });
  const tile = xml.browserconfig.msapplication.tile;
  assert.equal(tile.TileColor._text, "white");
  for (const el of Object.values(tile)) if (el._attributes) checkRef(el._attributes.src);
  for (const line of result.html) {
    assert.ok(!line.includes("{{"));
    for (const [, name] of line.matchAll(/(?:href|content)="\/icons\/([^"]+)"/g)) checkRef(name);
  }
});

test("the CLI maps short and long flags independently and only writes requested files", async (t) => {
  const { execFileSync } = require("node:child_process");
  const cwd = await mkdtemp(join(tmpdir(), "iconator-cli-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const cli = join(__dirname, "../dist/cli.js");
  const input = join(__dirname, "../src/test/test.png");
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });

  assert.equal(run(
    "-i", input, "-o", "out", "-d", "assets", "-c", "white",
    "--themeColor", "teal", "--appName", "One", "--appDeveloper", "Two",
    "--appDescription", "Three", "--appDeveloperUrl", "https://example.org",
    "--sets", "android", "firefox", "--logging", "silent"
  ), "");
  assert.deepEqual(await readdir(cwd), ["out"]);
  const manifest = JSON.parse(await readFile(join(cwd, "out/manifest.json")));
  assert.equal(manifest.background_color, "white");
  assert.equal(manifest.theme_color, "teal");
  const app = JSON.parse(await readFile(join(cwd, "out/manifest.webapp")));
  assert.equal(app.name, "One");
  assert.equal(app.description, "Three");
  assert.deepEqual(app.developer, { name: "Two", url: "https://example.org" });

  run("--input", input, "--output", "minimal", "--sets", "android", "--meta", "none");
  assert.deepEqual(
    (await readdir(join(cwd, "minimal"))).sort(),
    groups.android.map((icon) => icon.name).sort()
  );
});

test("native ESM and legacy default imports both expose the API", async () => {
  const esm = await import("../dist/index.js");
  assert.equal(typeof esm.default, "function");
  assert.equal(esm.default, iconator);
  assert.equal(require("../dist"), iconator);
});
