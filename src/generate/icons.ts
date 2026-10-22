import { Payload, Icon } from "../types";
import iconGroups from "../icons.json";
import { blockLine, blockMid, blockLineSuccess } from "cli-block";
import { asyncForEach } from "../utils";
// import { isCached, createCacheFile, moveCachedIcons } from "../cache";

import { join, dirname, extname } from "path";
import { writeFile, mkdir } from "fs/promises";
import pngToIco from "png-to-ico";
import { Jimp, JimpMime } from "jimp";

export const createFolder = async (folder: string): Promise<void> => {
  await mkdir(folder, { recursive: true });
};

export const processIcon = async (image, icon, payload): Promise<void> => {
  let processImage = image.clone();

  if (icon.width && icon.height) {
    processImage = processImage.scaleToFit({ w: icon.width, h: icon.height });
  }
  if (icon.rotate) {
    processImage = processImage.rotate(icon.rotate);
  }
  if (!icon.transparent) {
    // Flatten onto white. The Apple touch/startup, Coast and Firefox sets are
    // declared non-transparent and must not ship an alpha channel.
    const backdrop = new Jimp({
      width: processImage.bitmap.width,
      height: processImage.bitmap.height,
      color: 0xffffffff,
    });
    processImage = backdrop.composite(processImage, 0, 0).opaque();
  }

  const filePath = join(payload.output, icon.name);
  const cacheFilePath = join(process.cwd(), ".cache/iconator", icon.name);

  await createFolder(dirname(filePath));
  await createFolder(".cache/iconator");

  const buffer = await processImage.getBuffer(JimpMime.png);

  if (extname(icon.name) === ".ico") {
    const icoFile = await pngToIco(buffer);
    await writeFile(filePath, icoFile);
    await writeFile(cacheFilePath, icoFile);
  } else {
    await writeFile(filePath, buffer);
    await writeFile(cacheFilePath, buffer);
  }
};

type Image = any;

export const loadSourceImage = async (input: string): Promise<Image> => {
  const sourceImage = await Jimp.read(input);
  return sourceImage;
};

export const buildIcons = async (payload: Payload): Promise<Payload> => {
  const isConfig = (value: string): boolean => payload.logging.includes(value);
  const fullLog = !isConfig("silent") && !isConfig("minimal");
  const minLog = !isConfig("silent") && isConfig("minimal");

  !isConfig("silent") && blockMid("Generate Icons");

  const allIcons = [];
  // const iconIsCached = await isCached(sourceImage, payload);

  // if (iconIsCached) {
  //   await moveCachedIcons(payload);
  //   log.BLOCK_LINE_SUCCESS("Copied all icons from cache");
  // } else {
  // createCacheFile(payload, sourceImage);
  await asyncForEach(Object.keys(iconGroups), async (groupName: string) => {
    if (!payload.sets || payload.sets.includes(groupName)) {
      if (fullLog) {
        blockLine();
        blockLine(groupName.toUpperCase());
      } else if (minLog) {
        blockLineSuccess(groupName);
      }

      // Push all icons into the allIcons for later reference
      for (let i = 0; i < iconGroups[groupName].length; i++) {
        allIcons.push(iconGroups[groupName][i]);
      }

      const sourceImage = await loadSourceImage(payload.input);

      await asyncForEach(iconGroups[groupName], async (icon: Icon) => {
        try {
          await processIcon(sourceImage, icon, payload).then(() => {
            fullLog && blockLineSuccess(icon.name);
          });
        } catch (err) {
          throw Error(err);
        }
      });
    }
  });
  // }
  return {
    ...payload,
    icons: allIcons,
    //cached: iconIsCached
  };
};
