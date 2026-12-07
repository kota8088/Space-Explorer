import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outputDirectory = resolve(root, "dist");

function parseEnvFile(contents) {
  const values = new Map();

  for (const line of contents.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!match || match[1] !== "CESIUM_ION_TOKEN") continue;

    let value = match[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values.set(match[1], value);
  }

  return values;
}

let fileValues = new Map();
try {
  fileValues = parseEnvFile(await readFile(resolve(root, ".env"), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const token = process.env.CESIUM_ION_TOKEN?.trim() ||
  fileValues.get("CESIUM_ION_TOKEN")?.trim();

if (!token) {
  throw new Error(
    "CESIUM_ION_TOKEN is missing. Set it in .env or the build environment."
  );
}

await mkdir(outputDirectory, { recursive: true });
await Promise.all([
  copyFile(resolve(root, "index.html"), resolve(outputDirectory, "index.html")),
  copyFile(resolve(root, "guide.md"), resolve(outputDirectory, "guide.md")),
  writeFile(
    resolve(outputDirectory, "cesium-config.js"),
    `window.CESIUM_ION_TOKEN = ${JSON.stringify(token)};\n`
  )
]);

console.log("GitHub Pages files prepared in dist/.");
