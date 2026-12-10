// Light-theme card art for the free blocks on /blocks, so a card shows light
// art in the light theme and its existing dark art in the dark one.
//
//   pnpm dev                          # in another terminal; shots come off :4500
//   pnpm blocks:light                 # every shelved block with no imageDark yet
//   pnpm blocks:light hero-01 cta-04  # just these (re-shoots their light art)
//   pnpm blocks:light --scale=2 flow-01  # dark art shot at 2x: half the viewport
//   pnpm blocks:light --frame flow-01    # a lone card: centred on its content
//
// Each block is shot off /preview/<name>?layout=bleed&theme=light, edge to edge,
// in a viewport the size of its current (dark) art, so the pair frames the same.
// Files are content-hashed (public/blocks/<name>-light-<hash>.jpg) so a re-shoot
// never serves a cached old image. The script then points the entry in
// lib/blocks.ts at the pair: `image` becomes the light shot and the old art
// moves to `imageDark`.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

import { BLOCK_LIBRARY } from "../lib/blocks.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = process.env.UI_ORIGIN ?? "http://localhost:4500";
const BLOCKS_TS = join(ROOT, "lib/blocks.ts");

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith("--"));
// Some dark art was shot at a device scale of 2: a 1280x720 file of a 640x360
// page. The light shot has to match that framing, not the file's pixel size.
const scale = Number(args.find((a) => a.startsWith("--scale="))?.split("=")[1] ?? 1);
// A lone card sits top left in the bleed preview; its dark art has it centred
// in a 16:9 frame, so --frame crops a 16:9 box around the content instead.
const frame = args.includes("--frame");
const targets = BLOCK_LIBRARY.filter((b) => b.shelf === "blocks" && b.image).filter((b) =>
  only.length ? only.includes(b.name) : !b.imageDark,
);

if (targets.length === 0) {
  console.log("nothing to capture: every shelved block already has light and dark art");
  process.exit(0);
}

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ colorScheme: "light", deviceScaleFactor: scale });
// The site's theme provider reads its stored choice before first paint, so the
// page boots light rather than swapping mid-shot.
await context.addInitScript(() => {
  try {
    localStorage.setItem("theme", "light");
  } catch {}
});
const page = await context.newPage();

let source = readFileSync(BLOCKS_TS, "utf8");
const failed = [];

for (const block of targets) {
  // The dark art the light shot is framed on; with a pair already in place, the
  // old light shot is replaced.
  const dark = block.imageDark ?? block.image;
  try {
    // Frame the light shot like the dark one: same size, in CSS pixels.
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${ORIGIN}${dark}`);
    const size = await page.evaluate(() => {
      const img = document.images[0];
      return img ? { width: img.naturalWidth, height: img.naturalHeight } : null;
    });
    if (!size) throw new Error(`could not read ${dark}`);
    size.width = Math.round(size.width / scale);
    size.height = Math.round(size.height / scale);
    await page.setViewportSize(size);

    // A block with a demo was shot off the demo; otherwise the built item's
    // type says which folder the preview loads it from.
    const type = existsSync(join(ROOT, "registry/default/examples", `${block.name}-demo.tsx`))
      ? "example"
      : JSON.parse(readFileSync(join(ROOT, "public/r", `${block.name}.json`), "utf8")).type;
    await page.goto(`${ORIGIN}/preview/${block.name}?layout=bleed&theme=light&type=${type}`, {
      waitUntil: "networkidle",
      timeout: 45_000,
    });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    // Long enough for an entrance to finish and a scroll-driven effect to light.
    await page.waitForTimeout(2500);

    const shot = await page.screenshot({
      type: "jpeg",
      quality: 82,
      clip: frame ? await frameOnContent(page, size) : undefined,
    });
    const hash = createHash("sha256").update(shot).digest("hex").slice(0, 8);
    const rel = `/blocks/${block.name}-light-${hash}.jpg`;
    writeFileSync(join(ROOT, "public", rel), shot);

    // `image: "<old>",` becomes the light shot plus `imageDark: "<old>",`; with
    // a pair already there, only the light line changes.
    const line = `    image: "${block.image}",\n`;
    const at = source.indexOf(`    name: "${block.name}",`);
    const imageAt = source.indexOf(line, at);
    if (at < 0 || imageAt < 0) throw new Error("entry not found in lib/blocks.ts");
    const next = block.imageDark
      ? `    image: "${rel}",\n`
      : `    image: "${rel}",\n    imageDark: "${block.image}",\n`;
    source = source.slice(0, imageAt) + next + source.slice(imageAt + line.length);
    if (block.imageDark && block.image !== rel && existsSync(join(ROOT, "public", block.image))) {
      rmSync(join(ROOT, "public", block.image));
    }

    console.log(`  ✓ ${block.name} ${size.width}x${size.height} -> ${rel}`);
  } catch (err) {
    failed.push(block.name);
    console.log(`  ✗ ${block.name}: ${err.message.split("\n")[0]}`);
  }
}

writeFileSync(BLOCKS_TS, source);
await browser.close();
if (failed.length) {
  console.log(`\n${failed.length} failed: ${failed.join(", ")}`);
  process.exit(1);
}

// A 16:9 box centred on the union of everything that paints, with the content
// filling about 80% of its width or height, clamped to the viewport.
async function frameOnContent(page, viewport) {
  const box = await page.evaluate(() => {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const el of document.querySelectorAll("[data-preview] *")) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) continue;
      if (rect.width >= innerWidth * 0.95 || rect.height >= innerHeight * 0.95) continue;
      // Only what paints: a fill, a border, its own text, or media. A layout
      // wrapper is often far wider than the card inside it.
      const style = getComputedStyle(el);
      const fill = style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.backgroundImage !== "none";
      const border = parseFloat(style.borderTopWidth) > 0 || parseFloat(style.borderLeftWidth) > 0;
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const media = /^(IMG|SVG|CANVAS|VIDEO)$/i.test(el.tagName);
      if (!fill && !border && !text && !media) continue;
      l = Math.min(l, rect.left);
      t = Math.min(t, rect.top);
      r = Math.max(r, rect.right);
      b = Math.max(b, rect.bottom);
    }
    return Number.isFinite(l) ? { l, t, r, b } : null;
  });
  if (!box) return undefined;
  let width = (box.r - box.l) / 0.8;
  let height = (box.b - box.t) / 0.8;
  if (width / height < 16 / 9) width = height * (16 / 9);
  else height = width * (9 / 16);
  width = Math.min(width, viewport.width);
  height = Math.min(height, viewport.height);
  const cx = (box.l + box.r) / 2;
  const cy = (box.t + box.b) / 2;
  return {
    x: Math.max(0, Math.min(viewport.width - width, cx - width / 2)),
    y: Math.max(0, Math.min(viewport.height - height, cy - height / 2)),
    width,
    height,
  };
}
