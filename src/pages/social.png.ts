import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

export const GET: APIRoute = async () => {
  const mark = (await readFile("public/mark.svg", "utf8")).replace(
    "<svg ",
    '<svg x="102" y="185" width="132" height="132" ',
  );
  const art = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#f8f9f6"/>
    ${mark}
    <text x="269" y="278" font-family="sans-serif" font-size="74" font-weight="bold" fill="#202a27">Math My Project</text>
    <text x="104" y="405" font-family="sans-serif" font-size="36" fill="#245440">Free material calculators for your next project</text>
  </svg>`;
  const png = await sharp(Buffer.from(art)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
