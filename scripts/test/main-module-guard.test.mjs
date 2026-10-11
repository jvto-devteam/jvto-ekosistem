import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// `new URL(import.meta.url).pathname` is "/D:/jvto-ekosistem/..." on Windows, which path.resolve turns
// into "C:\D:\...": an "am I the entry point?" guard built on it is never true there, so the script
// exits 0 and prints nothing. `:dry-run` then looks safe while doing nothing. Use fileURLToPath.
{
  const offenders = readdirSync(scriptsDir)
    .filter((n) => n.endsWith(".mjs"))
    .filter((n) => /new URL\(import\.meta\.url\)\.pathname/.test(readFileSync(path.join(scriptsDir, n), "utf8")));
  assert.deepEqual(offenders, [], `entry-point guard breaks on Windows (use fileURLToPath): ${offenders.join(", ")}`);
}

console.log("main-module-guard.test.mjs: all assertions passed");
