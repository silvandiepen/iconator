import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Jimp, Bitmap } from "jimp";
import png, { PNGColorType, PNGFilterType } from "@jimp/js-png";
import pngToIco from "png-to-ico";
import iconGroups from "../icons.json";
import { includeSet } from "../settings";
import { Payload, Icon } from "../types";

type Image = Awaited<ReturnType<typeof Jimp.read>>;
const encoder = png();

export const createFolder = async (folder: string): Promise<void> => {
  await mkdir(folder, { recursive: true });
};

export const loadSourceImage = (input: string): Promise<Image> => Jimp.read(input);

// Match Jimp's source-over-white arithmetic and byte truncation. Every possible
// channel/alpha pair fits in a 64 KiB table shared by all opaque canvases.
const overWhite = Buffer.alloc(256 * 256);
for (let alpha = 0; alpha < 256; alpha++) {
  const a = alpha / 255;
  for (let c = 0; c < 256; c++) {
    overWhite[alpha * 256 + c] = ((c / 255 * a + (1 - a)) / (1 + a - a)) * 255;
  }
}

const encodeCanvas = (image: Bitmap, icon: Icon): Buffer => {
  const { width, height, transparent } = icon;
  const x = Math.floor((width - image.width) / 2);
  const y = Math.floor((height - image.height) / 2);
  const color = transparent ? PNGColorType.COLOR_ALPHA : PNGColorType.COLOR;
  let data: Buffer;
  if (transparent && width === image.width && height === image.height) {
    data = image.data;
  } else if (transparent) {
    data = Buffer.alloc(width * height * 4);
    const stride = image.width * 4;
    for (let row = 0; row < image.height; row++) {
      image.data.copy(data, ((row + y) * width + x) * 4, row * stride, (row + 1) * stride);
    }
  } else {
    // Build RGB directly. The PNG must have no alpha channel, even for padded rows.
    data = Buffer.alloc(width * height * 3, 255);
    let src = 0;
    for (let row = 0; row < image.height; row++) {
      let dest = ((row + y) * width + x) * 3;
      for (let col = 0; col < image.width; col++, src += 4) {
        const offset = image.data[src + 3] * 256;
        data[dest++] = overWhite[offset + image.data[src]];
        data[dest++] = overWhite[offset + image.data[src + 1]];
        data[dest++] = overWhite[offset + image.data[src + 2]];
      }
    }
  }

  // One lossless filter avoids trying every PNG filter on every row.
  return encoder.encode({ data, width, height }, {
    filterType: PNGFilterType.SUB,
    deflateStrategy: 0,
    deflateLevel: 6,
    colorType: color,
    inputColorType: color,
    inputHasAlpha: transparent,
  });
};

interface Target {
  icon: Icon;
  frames?: Buffer[];
  index?: number;
}

const render = async (source: Image, icons: Icon[], payload: Payload): Promise<void> => {
  // Group by the actual fitted dimensions. Portrait and landscape variants
  // can reuse one resample. Release its pixels before processing the next group.
  const groups = new Map<string, Target[]>();
  const containers = new Map<string, Buffer[]>();
  const add = (target: Target) => {
    const { width, height, rotate } = target.icon;
    const scale = Math.min(width / source.width, height / source.height);
    const key = [Math.round(source.width * scale), Math.round(source.height * scale), rotate].join("/");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(target);
  };
  for (const icon of icons) {
    if (icon.name.endsWith(".ico") && icon.sizes?.length) {
      const frames: Buffer[] = [];
      containers.set(icon.name, frames);
      icon.sizes.forEach((size, index) => add({ icon: { ...icon, ...size }, frames, index }));
    } else {
      add({ icon });
    }
  }

  const write = async (name: string, data: Buffer) => {
    await writeFile(join(payload.output, name), data);
    if (!payload.logging?.includes("silent") && !payload.logging?.includes("minimal")) {
      console.log(name);
    }
  };

  await createFolder(payload.output);
  for (const targets of groups.values()) {
    const { width, height, rotate } = targets[0].icon;
    // Jimp resize replaces the bitmap data. Reuse the read-only input buffer
    // instead of duplicating all the source pixels for each scale.
    const fitted = new Jimp({ ...source.bitmap });
    if (rotate) fitted.rotate(rotate);
    fitted.scaleToFit({ w: width, h: height });
    const encoded = new Map<string, Buffer>();
    for (const { icon, frames, index } of targets) {
      const key = [icon.width, icon.height, icon.transparent].join("/");
      if (!encoded.has(key)) encoded.set(key, encodeCanvas(fitted.bitmap, icon));
      const data = encoded.get(key);
      if (frames) frames[index] = data;
      else await write(icon.name, icon.name.endsWith(".ico") ? await pngToIco(data) : data);
    }
  }
  for (const [name, frames] of containers) await write(name, await pngToIco(frames));
};

export const processIcon = (image: Image, icon: Icon, payload: Payload): Promise<void> =>
  render(image, [icon], payload);

export const buildIcons = async (payload: Payload): Promise<Payload> => {
  const icons: Icon[] = [];
  for (const [group, list] of Object.entries(iconGroups)) {
    if (!includeSet(payload, group)) continue;
    if (!payload.logging?.includes("silent")) console.log(group);
    icons.push(...list as Icon[]);
  }
  if (icons.length) await render(await loadSourceImage(payload.input), icons, payload);
  return { ...payload, icons };
};
