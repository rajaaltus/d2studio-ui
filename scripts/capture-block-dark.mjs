// Dark-theme card art for the free blocks on /blocks: the twin of
// capture-block-light.mjs. Use it when a block's dark art is stale: shot on an
// old stage colour, or a light shot that ended up in `imageDark`.
//
//   pnpm dev                          # in another terminal; shots come off :4500
//   pnpm blocks:dark hero-01 cta-04   # re-shoot these blocks' dark art
//
// Each block is shot off /preview/<name>?layout=bleed&theme=dark, edge to edge,
// in a viewport the size of its light art, so the pair frames the same. Files
// are content-hashed (public/blocks/<name>-dark-<hash>.jpg) so a re-shoot never
// serves a cached old image. The script points `imageDark` in lib/blocks.ts at
// the new file and deletes the old one when it lives under public/blocks/ (art
// under public/pro/ belongs to the pro mirror and is left alone).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

import { BLOCK_LIBRARY } from "../lib/blocks.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = process.env.UI_ORIGIN ?? "http://localhost:4500";
const BLOCKS_TS = join(ROOT, "lib/blocks.ts");

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (only.length === 0) {
  console.log("name the blocks to re-shoot, e.g. pnpm blocks:dark hero-01");
  process.exit(1);
}
const targets = BLOCK_LIBRARY.filter(
  (b) => b.shelf === "blocks" && b.image && b.imageDark && only.includes(b.name),
);

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ colorScheme: "dark" });
// The site's theme provider reads its stored choice before first paint, so the
// page boots dark rather than swapping mid-shot.
await context.addInitScript(() => {
  try {
    localStorage.setItem("theme", "dark");
  } catch {}
});
const page = await context.newPage();

let source = readFileSync(BLOCKS_TS, "utf8");
const failed = [];

for (const block of targets) {
  try {
    // Frame the dark shot like the light one: same size, in CSS pixels.
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${ORIGIN}${block.image}`);
    const size = await page.evaluate(() => {
      const img = document.images[0];
      return img ? { width: img.naturalWidth, height: img.naturalHeight } : null;
    });
    if (!size) throw new Error(`could not read ${block.image}`);
    await page.setViewportSize(size);

    const type = existsSync(join(ROOT, "registry/default/examples", `${block.name}-demo.tsx`))
      ? "example"
      : JSON.parse(readFileSync(join(ROOT, "public/r", `${block.name}.json`), "utf8")).type;
    await page.goto(`${ORIGIN}/preview/${block.name}?layout=bleed&theme=dark&type=${type}`, {
      waitUntil: "networkidle",
      timeout: 45_000,
    });
    // The light art centres a short block (a logo strip, a lone card) in its
    // frame, but the bleed preview now pins it to the top. Centre it here so
    // the pair frames the same; `safe` keeps a tall block from losing its top.
    await page.addStyleTag({
      content:
        "nextjs-portal{display:none!important}" +
        "[data-preview]{display:flex;flex-direction:column;justify-content:safe center}",
    });
    // Long enough for an entrance to finish and a scroll-driven effect to light.
    await page.waitForTimeout(2500);

    const shot = await page.screenshot({ type: "jpeg", quality: 82 });
    const hash = createHash("sha256").update(shot).digest("hex").slice(0, 8);
    const rel = `/blocks/${block.name}-dark-${hash}.jpg`;
    writeFileSync(join(ROOT, "public", rel), shot);

    const at = source.indexOf(`    name: "${block.name}",`);
    const line = `    imageDark: "${block.imageDark}",\n`;
    const darkAt = source.indexOf(line, at);
    if (at < 0 || darkAt < 0) throw new Error("entry not found in lib/blocks.ts");
    source = source.slice(0, darkAt) + `    imageDark: "${rel}",\n` + source.slice(darkAt + line.length);

    const old = join(ROOT, "public", block.imageDark);
    if (block.imageDark.startsWith("/blocks/") && block.imageDark !== rel && existsSync(old)) {
      rmSync(old);
    }

    console.log(`  ✓ ${block.name} ${size.width}x${size.height} -> ${rel}`);
  } catch (err) {
    failed.push(block.name);
    console.log(`  ✗ ${block.name}: ${err.message.split("\n")[0]}`);
  }
}

writeFileSync(BLOCKS_TS, source);
await browser.close();
const missing = only.filter((n) => !targets.some((b) => b.name === n));
if (missing.length) console.log(`\nnot shelved or missing a light/dark pair: ${missing.join(", ")}`);
if (failed.length) {
  console.log(`\n${failed.length} failed: ${failed.join(", ")}`);
  process.exit(1);
}
