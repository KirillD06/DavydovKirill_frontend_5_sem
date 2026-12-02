import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";

await writeFile("dist/manifest.webmanifest", await readFile("build/manifest.json"));
const files = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== "sw.js")
  .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/^dist\//, ""))
  .sort();
const worker = await readFile("build/sw.js", "utf8");
const hash = createHash("sha256").update(worker);
for (const file of files) hash.update(await readFile(`dist/${file}`));
const source = `const VERSION = "${hash.digest("hex").slice(0, 16)}";\nconst FILES = ${JSON.stringify(files)};\n`;
await writeFile("dist/sw.js", source + worker);
