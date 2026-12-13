import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const sourceArgument = process.argv[2];
if (!sourceArgument) {
  throw new Error("Provide the source photograph folder: npm run prepare:installations -- D:/P_Photos");
}

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceDirectory = path.resolve(sourceArgument);
const outputDirectory = path.join(root, "public", "installations");
const installations = JSON.parse(
  await readFile(path.join(root, "src", "installation-data.json"), "utf8"),
);
const safeName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sources = new Set();

for (const installation of installations) {
  if (!safeName.test(installation.id) || installation.photos.length === 0) {
    throw new Error(`Invalid installation gallery: ${installation.id}`);
  }
  const filenames = new Set();
  for (const photo of installation.photos) {
    if (!safeName.test(photo.file) || filenames.has(photo.file)) {
      throw new Error(`Invalid or duplicate output filename: ${photo.file}`);
    }
    if (path.basename(photo.source) !== photo.source || !/\.jpe?g$/i.test(photo.source)) {
      throw new Error(`Invalid source photograph: ${photo.source}`);
    }
    if (sources.has(photo.source)) {
      throw new Error(`Duplicate source photograph: ${photo.source}`);
    }
    await stat(path.join(sourceDirectory, photo.source));
    filenames.add(photo.file);
    sources.add(photo.source);
  }
}

let sourceBytes = 0;
let outputBytes = 0;
for (const installation of installations) {
  const destination = path.join(outputDirectory, installation.id);
  await mkdir(destination, { recursive: true });
  for (const photo of installation.photos) {
    const source = path.join(sourceDirectory, photo.source);
    sourceBytes += (await stat(source)).size;
    for (const variant of [
      { size: 1600, quality: 82, suffix: "" },
      { size: 720, quality: 76, suffix: ".thumb" },
    ]) {
      const output = path.join(destination, `${photo.file}${variant.suffix}.webp`);
      const result = await sharp(source)
        .rotate()
        .resize({
          width: variant.size,
          height: variant.size,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: variant.quality })
        .toFile(output);
      outputBytes += result.size;
    }
  }
}

console.log(`Prepared ${sources.size} photographs in ${installations.length} galleries.`);
console.log(`Originals: ${(sourceBytes / 1024 / 1024).toFixed(2)} MB; WebP copies including thumbnails: ${(outputBytes / 1024 / 1024).toFixed(2)} MB.`);
console.log("Original files are unchanged. Output copies contain no EXIF metadata.");
