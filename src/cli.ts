#!/usr/bin/env node
import Iconator from "./";
import { settings } from "./settings";

Iconator(settings()).catch((error: unknown) => {
  console.error("Iconator:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
