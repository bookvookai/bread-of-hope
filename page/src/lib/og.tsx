import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";

/** Brand fonts for next/og ImageResponse (static WOFF; see src/assets/fonts). */
export async function ogFonts() {
  const [extraBold, semiBold] = await loadFontFiles();
  return [
    {
      name: "Manrope",
      data: extraBold,
      weight: 800 as const,
      style: "normal" as const,
    },
    {
      name: "Manrope",
      data: semiBold,
      weight: 600 as const,
      style: "normal" as const,
    },
  ];
}

/**
 * File reads are I/O; caching them lets the OG routes prerender under Cache
 * Components. Returns ArrayBuffers because next/og (Satori) needs them, and
 * a cached Buffer comes back as a plain Uint8Array.
 */
async function loadFontFiles() {
  "use cache";
  cacheLife("max");
  const dir = join(process.cwd(), "src/assets/fonts");
  const files = await Promise.all(
    ["manrope-latin-800-normal.woff", "manrope-latin-600-normal.woff"].map(
      (f) => readFile(join(dir, f)),
    ),
  );
  return files.map(
    (b) =>
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
  );
}

/** The real white Bread of Hope logo (from the client's brand files) as a data URL for ImageResponse. */
export async function ogLogoWhite() {
  "use cache";
  cacheLife("max");
  const file = await readFile(
    join(process.cwd(), "src/assets/brand/logo-white.png"),
  );
  return `data:image/png;base64,${file.toString("base64")}`;
}
