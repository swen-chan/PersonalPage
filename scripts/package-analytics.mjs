import { mkdir, copyFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = join(root, ".local/functions/swen-stats");
const files = {
  "backend/api.mjs": "api.mjs", "backend/cloud.mjs": "cloud.mjs",
  "backend/cloud-store.mjs": "cloud-store.mjs", "backend/function.cjs": "index.js",
  "backend/report.mjs": "report.mjs", "analytics-links.json": "analytics-links.json",
};
await mkdir(dir, { recursive: true });
const allowed = new Set([...Object.values(files), "package.json"]);
if ((await readdir(dir)).some(file => !allowed.has(file))) throw new Error("Unexpected file in staging directory");
for (const [source, name] of Object.entries(files)) await copyFile(join(root, source), join(dir, name));
await writeFile(join(dir, "package.json"), JSON.stringify({
  name: "swen-stats", version: "1.0.0", private: true, main: "index.js",
  dependencies: { "@cloudbase/node-sdk": "4.2.4" },
}, null, 2));
console.log("Packaged", dir);
