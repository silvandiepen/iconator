# Iconator

Generate favicons, touch icons, startup screens and browser manifests from a PNG or JPEG. Requires Node 18 or later.

```sh
npx iconator -i logo.png -o public/icons -d icons
```

For a small website, request just the four favicon files.

```sh
npx iconator -i logo.png -o public/icons --sets favicons --meta none
```

## Use from Node

```js
import iconator from "iconator";

const result = await iconator({
  input: "logo.png",
  output: "public/icons",
  destination: "icons",
  sets: ["favicons", "android"],
  appName: "My site",
  themeColor: "#10243a",
  logging: ["silent"],
});

console.log(result.html.join("\n"));
```

The API returns the resolved settings, an array of icon definitions and HTML lines for the selected files. CommonJS supports both `require("iconator")` and `require("iconator").default`. Only the CLI reads command-line flags.

Images retain their aspect ratio and are centered on a canvas of the requested dimensions. Unused space is transparent where supported and white for opaque icons. The ICO carries 16, 24, 32, 48 and 64 pixel frames.

See [settings](docs/settings.md) for selections, public URLs and metadata. Use a fresh output folder when changing selections. Iconator leaves unrelated files alone.

## Development

Run `npm ci`, then `npm test`. The tests build the package and check decoded pixels, ICO frames, CLI flags, manifests and links. Run `npm run benchmark` for three full builds or `npm run benchmark -- 5 path/to/logo.png` for a different input.
