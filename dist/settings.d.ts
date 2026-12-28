import { Payload } from "./types";
export declare const defaultSettings: Payload;
export declare const includeSet: (payload: Payload, group: string) => boolean;
export declare const includeMeta: (payload: Payload, group: string) => boolean;
export declare const validateSettings: (payload: Payload) => void;
export declare const settings: (args?: string[]) => Payload;
