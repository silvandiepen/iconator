import { buildHtml } from "./html";
import { settings } from "../__mock__";

describe("Test HTML Creating", () => {
  it("Result is an array with the right length", async () => {
    const { html } = await buildHtml(settings).then((r) => r);

    // Assert
    expect(html.length).toBe(49);
    expect(html.join("\n")).not.toContain("favicon-128x128.png");
  });
  it("Result has a different output", async () => {
    const altSettings = { ...settings, output: "test", destination: "" };
    const { html } = await buildHtml(altSettings).then((r) => r);

    // Assert
    expect(html[0]).toEqual('<link rel="manifest" href="/test/manifest.json">');
  });
  it("Result should have an alternative output dir", async () => {
    const altSettings = {
      ...settings,
      output: "test",
      destination: "test-destination",
    };
    const { html } = await buildHtml(altSettings).then((r) => r);

    // Assert
    expect(html[0]).toEqual(
      '<link rel="manifest" href="/test-destination/manifest.json">'
    );
  });
  it("Test if the url is being added rightfully", async () => {
    const altSettings = {
      ...settings,
      url: "https://testdomain.com",
      output: "test",
    };
    const { html } = await buildHtml(altSettings).then((r) => r);

    // Assert
    expect(html[0]).toEqual(
      '<link rel="manifest" href="https://testdomain.com/test/manifest.json">'
    );
  });
});

it("escapes attributes and normalizes URL separators without inventing links", async () => {
  const { html } = await buildHtml({
    ...settings,
    url: "https://example.org/",
    destination: "/icons/",
    appName: '"hello" & <world>',
    color: "red",
    themeColor: "green",
    sets: ["android"],
  });
  expect(html).toEqual([
    '<link rel="manifest" href="https://example.org/icons/manifest.json">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="theme-color" content="green">',
    '<meta name="application-name" content="&quot;hello&quot; &amp; &lt;world&gt;">',
  ]);
});

it("omits references to suppressed metadata and unrelated icon sets", async () => {
  const { html } = await buildHtml({
    ...settings, sets: ["windows", "android", "yandex"], meta: ["none"],
  });
  expect(html.join(" ")).not.toMatch(/\.xml|\.json|apple-touch|favicon\.ico/);
  expect(html.join(" ")).toContain("mstile-144x144.png");
});
