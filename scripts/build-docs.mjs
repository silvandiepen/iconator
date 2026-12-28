import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";
import { marked } from "marked";

// Only publish the project documentation, never the package or artwork sources.
const pages = new Map([
  ["README.md", { title: "Iconator", url: "/" }],
  ["docs/README.md", { title: "Documentation", url: "/docs/" }],
  ["docs/usage.md", { title: "Usage", url: "/docs/usage/" }],
  ["docs/settings.md", { title: "Settings", url: "/docs/settings/" }],
]);

for (const [source, { title, url }] of pages) {
  const text = await readFile(source, "utf8");
  const content = marked.parse(text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""), {
    walkTokens(token) {
      if (token.type !== "link" || !token.href.endsWith(".md")) return;
      const page = pages.get(posix.join(posix.dirname(source), token.href));
      if (!page) throw new Error(`Unknown documentation link in ${source}: ${token.href}`);
      token.href = page.url;
    },
  });
  const nav = Array.from(pages.values(), (page) =>
    `<a href="${page.url}"${page.url === url ? ' aria-current="page"' : ""}>${page.title}</a>`
  ).join(" ");
  const file = join("public", url, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title === "Iconator" ? title : title + " | Iconator"}</title>
<link rel="icon" href="/favicon.png">
<style>
body { max-width: 52rem; margin: auto; padding: 2rem 5%; font: 1rem/1.6 system-ui, sans-serif; color: #182339 }
nav { display: flex; flex-wrap: wrap; gap: 1rem; padding-bottom: 1rem; border-bottom: 1px solid #ced7e4 }
a { color: #194da7; text-underline-offset: .2em }
[aria-current] { font-weight: bold; color: inherit }
h1, h2 { line-height: 1.2; margin-top: 1.5em }
pre { overflow: auto; padding: 1rem; background: #182339; color: #f7f9fc; border-radius: .4rem }
table { border-collapse: collapse; overflow-wrap: anywhere; width: 100% }
th, td { padding: .5rem; text-align: left; vertical-align: top; border-bottom: 1px solid #ced7e4 }
</style>
</head>
<body>
<nav>${nav}</nav>
<main>${content}</main>
</body>
</html>\n`);
}
await copyFile("media/favicon.png", "public/favicon.png");
