import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const lock = JSON.parse(await readFile(`${root}package-lock.json`, "utf8"));
const outputDir = `${root}vendor-archive/tarballs`;
await mkdir(outputDir, { recursive: true });

const packages = Object.entries(lock.packages ?? {})
  .filter(([path, info]) => path && info?.resolved && info?.integrity)
  .map(([path, info]) => ({
    name: path.split("node_modules/").at(-1),
    version: info.version,
    resolved: info.resolved,
    integrity: info.integrity,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const manifest = [];
for (const pkg of packages) {
  const response = await fetch(pkg.resolved);
  if (!response.ok) {
    throw new Error(`Download failed ${response.status}: ${pkg.resolved}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const actual = `sha512-${createHash("sha512").update(bytes).digest("base64")}`;
  if (actual !== pkg.integrity) {
    throw new Error(`Integrity mismatch for ${pkg.name}@${pkg.version}`);
  }
  const filename = `${pkg.name.replaceAll("/", "__")}-${pkg.version}.tgz`;
  await writeFile(`${outputDir}/${filename}`, bytes);
  manifest.push({ ...pkg, filename, size: bytes.length });
  console.log(`${pkg.name}@${pkg.version} ${bytes.length} bytes`);
}

await writeFile(
  `${root}vendor-archive/manifest.json`,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), packages: manifest }, null, 2)}\n`,
);
console.log(`Archived ${manifest.length} tarballs in ${outputDir}`);
