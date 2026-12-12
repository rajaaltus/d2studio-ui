import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { findBlock, type BlockDef } from "@/lib/blocks";
import { inlinedImages, type PromptFile, type PromptInfo } from "@/lib/block-prompt";

/**
 * The parts of a block's prompt that live on disk: the source of the D2 items
 * it builds on, the theme tokens it reads and the global rules it borrows from
 * this site. Server only, at build time.
 */

const PUBLIC = path.join(process.cwd(), "public");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The body of the first top-level `selector { … }` in a stylesheet. */
function ruleBody(css: string, selector: string) {
  const start = css.search(new RegExp(`^${escape(selector)} \\{`, "m"));
  return start < 0 ? "" : css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
}

/** `@keyframes name { … }`, braces balanced, with its indentation taken off. */
function keyframes(css: string, name: string) {
  const start = css.search(new RegExp(`@keyframes ${escape(name)} \\{`));
  if (start < 0) return "";
  let depth = 0;
  let end = css.indexOf("{", start);
  do {
    if (css[end] === "{") depth++;
    if (css[end] === "}") depth--;
    end++;
  } while (depth && end < css.length);
  return css.slice(start, end).replace(/^ {2}/gm, "");
}

/** Utilities that take a theme colour: `bg-muted`, `text-muted-foreground/80`. */
const COLOUR =
  "(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|inset-shadow|divide|decoration|accent|caret|placeholder)-";

function usedTokens(css: string, source: string) {
  // A bare `border` class draws in --border through the theme's base layer.
  const bareBorder = /["'`\s](?:[\w-]+:)*border(?:-[trblxy])?["'`\s]/.test(source);
  const read = (selector: string) =>
    ruleBody(css, selector)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split(";")
      .map((d) => d.trim())
      .filter((d) => {
        const token = d.match(/^--([\w-]+):/)?.[1];
        // --radius is the project's own call, and a variable the block sets
        // for itself is not a theme token even if this site has one too.
        if (!token || token === "radius") return false;
        if (new RegExp(`--${token}["'\\]]*\\s*:`).test(source)) return false;
        return (
          (token === "border" && bareBorder) ||
          new RegExp(`(?:${COLOUR}|--|--color-)${token}(?![\\w-])`).test(source)
        );
      })
      .map((d) => `${d};`);
  return { light: read(":root"), dark: read(".dark") };
}

/** `.animate-*` helpers defined in this site's stylesheet and nowhere in the block. */
function borrowedCss(css: string, source: string) {
  const out: string[] = [];
  for (const [rule, name, body] of css.matchAll(/^[ \t]*\.(animate-[\w-]+) \{([^}]*)\}/gm)) {
    if (!new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(source) || source.includes(`.${name}`)) continue;
    const frames = body.match(/animation:\s*([\w-]+)/)?.[1];
    out.push(...(frames ? [keyframes(css, frames)] : []), rule.replace(/^ {2}/gm, ""));
  }
  return out.join("\n\n");
}

/** The `css` a catalogue entry declares, written out as a stylesheet. */
function cssText(rules: Record<string, unknown>, indent = ""): string {
  return Object.entries(rules)
    .map(([key, value]) =>
      typeof value === "object" && value
        ? `${indent}${key} {\n${cssText(value as Record<string, unknown>, `${indent}  `)}\n${indent}}`
        : `${indent}${key}: ${value};`,
    )
    .join(indent ? "\n" : "\n\n");
}

/** The files of another D2 item that this source reaches by import. */
async function reachedFiles(item: string, source: string): Promise<PromptFile[]> {
  const built = JSON.parse(await readFile(path.join(PUBLIC, "r", `${item}.json`), "utf8")) as {
    files: PromptFile[];
  };
  const files = built.files.map((f) => ({
    path: f.path.replace(/^registry\/default\//, ""),
    content: f.content,
  }));
  const reached = new Set<PromptFile>();
  const follow = (content: string) => {
    for (const [, from] of content.matchAll(/from ["'](?:\.|@)\/([^"']+)["']/g)) {
      const hit = files.find((f) => f.path.replace(/\.tsx?$/, "").endsWith(from.replace(/^components\//, "")));
      if (!hit || reached.has(hit)) continue;
      reached.add(hit);
      follow(hit.content);
    }
  };
  follow(source);
  return [...reached];
}

export async function promptInfo(
  block: BlockDef,
  files: PromptFile[],
  packages: string[],
  needs: string[],
): Promise<PromptInfo> {
  for (const image of inlinedImages(block.name, files))
    if (!existsSync(path.join(PUBLIC, image)))
      throw new Error(`public${image} is missing: run pnpm registry:build`);

  const own = files.map((f) => f.content).join("\n");
  const shadcn: string[] = [];
  const linked: string[] = [];
  const extraFiles: PromptFile[] = [];
  for (const need of needs) {
    const d2 = need.match(/^https:\/\/(?:ui\.)?d2studio\.dev\/r\/([\w-]+)\.json$/)?.[1];
    if (!need.startsWith("https://")) shadcn.push(need);
    else if (!d2) linked.push(need);
    // D2's copies of the stock primitives: the project has its own already.
    else if (findBlock(d2)?.shelf === "components") shadcn.push(d2);
    else extraFiles.push(...(await reachedFiles(d2, own)));
  }

  const css = await readFile(path.join(process.cwd(), "app", "globals.css"), "utf8");
  const source = [own, ...extraFiles.map((f) => f.content)].join("\n");
  const tokens = usedTokens(css, source);
  const ownCss = block.css ? cssText(block.css) : "";
  const vars = (block.cssVars ?? {}) as Record<string, Record<string, string> | undefined>;
  for (const mode of ["light", "dark"] as const)
    for (const [key, value] of Object.entries(vars[mode] ?? {}))
      if (!tokens[mode].some((t) => t.startsWith(`--${key}:`))) tokens[mode].push(`--${key}: ${value};`);

  return {
    name: block.name,
    title: block.title,
    description: block.description,
    categories: block.categories,
    packages,
    shadcn,
    linked,
    extraFiles,
    tokens,
    css: [ownCss, borrowedCss(css, `${source}\n${ownCss}`)].filter(Boolean).join("\n\n"),
  };
}

