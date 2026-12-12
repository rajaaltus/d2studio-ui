// Writes every picture a built item inlines as base64 to a real file:
//
//   public/r/images/<item>/<constant>.webp
//
// footer-01 carries its art as data URLs so `npx shadcn add` brings it along.
// The "Copy prompt" text (lib/block-prompt.ts) carries the source too, but no
// assistant retypes 250 KB of base64 intact, so there the constants point at
// these files by URL instead. Runs after `shadcn build`, off public/r, so a new
// block that inlines its art is covered without listing it anywhere.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const R = resolve(dirname(fileURLToPath(import.meta.url)), "..", "public", "r");
const OUT = join(R, "images");
// Keep the pattern and the file name in step with INLINED and imageFile() in
// lib/block-prompt.ts. The block page fails the build if a file is missing.
const INLINED = /export const (\w+)[^=]*=\s*"data:image\/([\w+]+);base64,([A-Za-z0-9+/=]{2000,})"/g;
const imageFile = (constant, type) =>
  `${constant.replace(/_SRC$/, "").toLowerCase().replace(/_/g, "-")}.${type === "jpeg" ? "jpg" : type.replace("+xml", "")}`;

rmSync(OUT, { recursive: true, force: true });

let count = 0;
for (const file of readdirSync(R).filter((f) => f.endsWith(".json") && f !== "registry.json")) {
  const item = JSON.parse(readFileSync(join(R, file), "utf8"));
  for (const { content } of item.files ?? [])
    for (const [, constant, type, data] of (content ?? "").matchAll(INLINED)) {
      mkdirSync(join(OUT, item.name), { recursive: true });
      writeFileSync(join(OUT, item.name, imageFile(constant, type)), Buffer.from(data, "base64"));
      count++;
    }
}
console.log(`public/r/images: ${count} inlined image${count === 1 ? "" : "s"} written out`);
