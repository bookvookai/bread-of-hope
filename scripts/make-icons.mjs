// Rebuilds the favicon / app icons from the original site's icon source.
//
//   node scripts/make-icons.mjs
//
// The live site's favicon is WordPress's centre-square crop of
// "Bread-of-Hope-LOGO32.png" (the bread mark + white stacked "BREAD of HOPE"
// wordmark, from the client Drive 2024 folder). We repeat that exact framing
// from the full-size file so the tab icon looks the same, only sharper.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "src/assets/brand/logo-stacked-white.png";
const PINE = "#144047"; // brand dark teal: backdrop where transparency isn't allowed

const meta = await sharp(SOURCE).metadata();
const side = Math.min(meta.width, meta.height);
const crop = {
  left: Math.round((meta.width - side) / 2),
  top: Math.round((meta.height - side) / 2),
  width: side,
  height: side,
};
const square = (size) => {
  const img = sharp(SOURCE)
    .extract(crop)
    .resize(size, size, { kernel: "lanczos3" });
  // Small sizes get a touch of sharpening so the mark doesn't go mushy.
  return size <= 48 ? img.sharpen({ sigma: 0.6 }) : img;
};

// icon.png: transparent, like the original.
await square(512).png({ compressionLevel: 9 }).toFile("src/app/icon.png");

// apple-icon.png: iOS fills transparency with black, so give it the brand teal.
await square(180)
  .flatten({ background: PINE })
  .png({ compressionLevel: 9 })
  .toFile("src/app/apple-icon.png");

// favicon.ico: 16/32/48 PNG-in-ICO entries.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => square(s).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(s, at); // width
  header.writeUInt8(s, at + 1); // height
  header.writeUInt8(0, at + 2); // palette
  header.writeUInt8(0, at + 3); // reserved
  header.writeUInt16LE(1, at + 4); // colour planes
  header.writeUInt16LE(32, at + 6); // bits per pixel
  header.writeUInt32LE(pngs[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...pngs]));

console.log(
  `icons from ${SOURCE} (${meta.width}×${meta.height}, centre ${side}px square)`,
);
