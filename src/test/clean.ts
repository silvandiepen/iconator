import { rimrafSync } from "rimraf";

export const cleanup = (folder: string) => {
	rimrafSync(folder);
};

cleanup("../../temp");
