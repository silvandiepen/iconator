import { Jimp } from "jimp";
import { Payload, Icon } from "../types";
type Image = Awaited<ReturnType<typeof Jimp.read>>;
export declare const createFolder: (folder: string) => Promise<void>;
export declare const loadSourceImage: (input: string) => Promise<Image>;
export declare const processIcon: (image: Image, icon: Icon, payload: Payload) => Promise<void>;
export declare const buildIcons: (payload: Payload) => Promise<Payload>;
export {};
