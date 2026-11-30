import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";

const manifest = {
  id: "./",
  name: "Типы грунтов",
  short_name: "Грунты",
  lang: "ru",
  start_url: "./#/soil_types",
  scope: "./",
  display: "standalone",
  theme_color: "#f4d35e",
  background_color: "#f6f7f2",
  icons: [
    { src: "./icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "./icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "./icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};
await writeFile("dist/manifest.webmanifest", JSON.stringify(manifest, null, 2));
const files = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== "sw.js")
  .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/^dist\//, ""))
  .sort();
const worker = await readFile("build/sw.js", "utf8");
const hash = createHash("sha256").update(worker);
for (const file of files) hash.update(await readFile(`dist/${file}`));
const source = `const VERSION = "${hash.digest("hex").slice(0, 16)}";\nconst FILES = ${JSON.stringify(files)};\n`;
await writeFile("dist/sw.js", source + worker);
