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

/** The heart mark as JSX for ImageResponse (Satori supports inline SVG). */
export function OgMark({
  size,
  bg = "#E93624",
  fg = "#FFFFFF",
}: {
  size: number;
  bg?: string;
  fg?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="20" fill={bg} />
      <path
        d="M20 29.5s-9-5.6-9-12.1A5.1 5.1 0 0 1 20 14a5.1 5.1 0 0 1 9 3.4c0 6.5-9 12.1-9 12.1Z"
        fill={fg}
      />
      <path
        d="M15.5 17.6c1.4-1.3 3-1.9 4.5-1.9s3.1.6 4.5 1.9"
        fill="none"
        stroke={bg}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
