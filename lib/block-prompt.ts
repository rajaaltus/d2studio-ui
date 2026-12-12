/**
 * The "Copy prompt" text for a block: everything a coding assistant needs to
 * build it, in one paste. Full source, packages, theme tokens, the CSS and the
 * images it leans on, then how to use it and what to check.
 *
 * Pure and browser-safe: the menu composes the text on click from the files the
 * page already holds, so the source is not sent twice. What has to be read off
 * disk is gathered in lib/block-prompt-info.ts.
 */

export const SITE = "https://ui.d2studio.dev";

export type PromptFile = { path: string; content: string };

export type PromptInfo = {
  name: string;
  title: string;
  description: string;
  categories: string[];
  packages: string[];
  /** shadcn/ui components it imports, by name. */
  shadcn: string[];
  /** Third-party registry items it builds on, as item URLs. */
  linked: string[];
  /** Source of the D2 items it builds on, only the files it reaches. */
  extraFiles: PromptFile[];
  /** Theme tokens the block reads, as CSS declarations. */
  tokens: { light: string[]; dark: string[] };
  /** Global rules the block uses that ship in no file of its own. */
  css: string;
};

/** A picture inlined as a data URL. Shorter ones are noise tiles and icons. */
const INLINED = /(export const (\w+)[^=]*=\s*)"data:image\/([\w+]+);base64,[A-Za-z0-9+/=]{2000,}"/g;

/** File under public/r/images/<name>/, written by scripts/build-block-images.mjs. */
const imageFile = (constant: string, type: string) =>
  `${constant.replace(/_SRC$/, "").toLowerCase().replace(/_/g, "-")}.${type === "jpeg" ? "jpg" : type.replace("+xml", "")}`;

/** The public/ paths of the pictures a block inlines. */
export function inlinedImages(name: string, files: PromptFile[]): string[] {
  return files.flatMap(({ content }) =>
    [...content.matchAll(INLINED)].map((m) => `/r/images/${name}/${imageFile(m[2], m[3])}`),
  );
}

/** "ui/card.tsx" in the registry lands at components/ui/card.tsx in a project. */
const projectPath = (path: string) => (path.startsWith("ui/") ? `components/${path}` : path);

/** Source as it should read in someone's project, with every picture a link. */
function portable(name: string, content: string) {
  const images = new Set<string>();
  const link = (path: string) => {
    images.add(`${SITE}${path}`);
    return `${SITE}${path}`;
  };
  const text = content
    // The CLI rewrites these registry imports on install; do the same here.
    .replace(/@\/registry\/default\/(ui|components|hooks|lib)\//g, (_, dir: string) =>
      dir === "ui" ? "@/components/ui/" : `@/${dir}/`,
    )
    .replace(INLINED, (_, head: string, constant: string, type: string) =>
      `${head}"${link(`/r/images/${name}/${imageFile(constant, type)}`)}"`,
    )
    // Art this site serves from public/, which a consumer's project lacks.
    .replace(/(["'`])(\/(?:registry\/assets\/[\w\-/.]+|icon-(?:light|dark))\.(?:webp|png|jpe?g|gif|svg|avif))\1/g,
      (_, quote: string, path: string) => `${quote}${link(path)}${quote}`,
    );
  return { text, images: [...images] };
}

export const PROMPT_TOOLS = [
  { id: "v0", label: "v0" },
  { id: "lovable", label: "Lovable" },
  { id: "bolt", label: "Bolt" },
  { id: "claude-code", label: "Claude Code" },
  { id: "cursor", label: "Cursor" },
  { id: "any", label: "Any other AI" },
] as const;

export type PromptTool = (typeof PROMPT_TOOLS)[number]["id"];

/** What differs between tools: the project they write into and what they can run. */
function toolNotes(tool: PromptTool, usesNext: boolean): string[] {
  const swapNext =
    "replace `next/image` with a plain `<img>` (for an image with `fill`, add `absolute inset-0 h-full w-full` to its classes) and `next/link` with this project's own link component or an `<a>`";
  const nextHost = `if it uses \`next/image\`, allow the host \`${new URL(SITE).host}\` under \`images.remotePatterns\` in the Next.js config, or the images will not load`;
  switch (tool) {
    case "v0":
      return [
        "This is a v0 project: Next.js App Router, Tailwind CSS and shadcn/ui. Create the files at the paths below, from the project root.",
        "Keep the `\"use client\"` lines where they are and do not add new ones.",
        ...(usesNext ? [`For this block, ${nextHost}.`] : []),
      ];
    case "lovable":
      return [
        "This is a Lovable project: React and Tailwind CSS, not Next.js. Source lives in `src/`, and `@/` points at `src/`, so the paths below already start with `src/`.",
        "A `\"use client\"` line does nothing here. Leaving it in is fine.",
        ...(usesNext ? [`This block imports from Next.js, which this project does not have: ${swapNext}. Change nothing else.`] : []),
        "Use the shadcn/ui components and the `cn` helper this project already has. Do not create second copies.",
      ];
    case "bolt":
      return [
        "Look at this project's framework first. If source lives in `src/`, put the files below under `src/` and make sure `@/` points there.",
        ...(usesNext ? [`This block imports from Next.js. If this project is not Next.js, ${swapNext}. If it is, ${nextHost}.`] : []),
        "If Tailwind CSS v4 or the `@/` alias is missing, set it up before adding the files.",
      ];
    case "claude-code":
    case "cursor":
      return [
        "Read `package.json`, `tsconfig.json` and `components.json` (if there is one) first. Follow this project's package manager, folder layout and import alias, and adjust the paths below to match.",
        "Reuse the shadcn/ui components and the `cn` helper already in the project. Never overwrite them.",
        ...(usesNext ? [`This block imports from Next.js. If this project is not Next.js, ${swapNext}. If it is, ${nextHost}.`] : []),
        "When done, run the project's type check and lint, and fix only what these files introduced.",
      ];
    default:
      return [
        "It needs React, TypeScript and Tailwind CSS v4, with `@/` pointing at the source folder. If the project keeps source in `src/`, put the files below under `src/`.",
        ...(usesNext ? [`This block imports from Next.js. If this project is not Next.js, ${swapNext}. If it is, ${nextHost}.`] : []),
      ];
  }
}

function placement(categories: string[]) {
  if (categories.includes("footer"))
    return "Put it at the bottom of the shared page layout, outside any padded or max-width wrapper, so it runs edge to edge on every page.";
  if (categories.includes("hero"))
    return "Put it at the top of the home page, outside any padded or max-width wrapper.";
  return "Put it where it belongs on the page. If that is not clear, show it on its own on the home page.";
}

const fence = (language: string, code: string) => {
  const ticks = code.includes("```") ? "````" : "```";
  return `${ticks}${language}\n${code.trim()}\n${ticks}`;
};

const list = (lines: string[]) => lines.map((l) => `- ${l}`).join("\n");

export function blockPrompt(info: PromptInfo, files: PromptFile[], tool: PromptTool): string {
  const root = tool === "lovable" ? "src/" : "";
  const sources = [...files, ...info.extraFiles].map((f) => {
    const { text, images } = portable(info.name, f.content);
    return { path: `${root}${projectPath(f.path)}`, text, images };
  });
  const all = sources.map((s) => s.text).join("\n");
  const images = [...new Set(sources.flatMap((s) => s.images))];
  const inlined = images.some((src) => src.includes("/r/images/"));
  const usesNext = /from ["']next\//.test(all);

  const entry = sources[0];
  const importPath = `@/${projectPath(files[0].path).replace(/\.tsx?$/, "")}`;
  const byDefault = entry.text.match(/export default (?:function )?([A-Z]\w*)/)?.[1];
  const component = byDefault ?? entry.text.match(/export (?:function|const) ([A-Z]\w*)/)?.[1];
  // Only a type the component itself takes, not one of its inner parts'.
  const propsType =
    component &&
    entry.text.match(new RegExp(`function ${component}\\s*\\((?:\\{[\\s\\S]*?\\}|\\w+):\\s*(\\w*Props)\\b`))?.[1];
  const takesProps = component && new RegExp(`function ${component}\\s*\\(\\s*[^)\\s]`).test(entry.text);
  const usesBorder = /["'`\s](?:[\w-]+:)*border(?:-[trblxy])?["'`\s]/.test(all);

  const usesCn = /["']@\/lib\/utils["']/.test(all);

  // What the entry declares, plus anything the source imports that it missed.
  const declared = info.packages.map((p) => p.replace(/(?!^)@.*$/, ""));
  const imported = [...all.matchAll(/(?:from|^import) ["']((?:@[\w-]+\/)?[\w][\w.-]*)(?:\/[^"']*)?["']/gm)]
    .map((m) => m[1])
    .filter((p) => !["react", "react-dom", "next"].includes(p) && !declared.includes(p));
  const packages = [
    ...new Set([...info.packages, ...imported, ...(usesCn ? ["clsx", "tailwind-merge"] : [])]),
  ];
  const terminal = tool !== "lovable";

  const install = [
    packages.length
      ? `npm packages: ${packages.map((p) => `\`${p}\``).join(", ")}${terminal ? `\n\n${fence("bash", `npm install ${packages.map((p) => (/[\^~<>* ]/.test(p) ? `"${p}"` : p)).join(" ")}`)}` : ". Add them to this project."}`
      : "npm packages: none. It needs only React and Tailwind CSS.",
    ...(info.shadcn.length
      ? [
          `shadcn/ui components: ${info.shadcn.map((c) => `\`${c}\``).join(", ")}. Skip any already in \`${root}components/ui\`.${terminal ? `\n\n${fence("bash", `npx shadcn@latest add ${info.shadcn.join(" ")}`)}` : ""}`,
        ]
      : []),
    ...info.linked.map(
      (url) => `One component from another library. Open ${url}: its source is listed under "files". Add it before the files below.`,
    ),
    `Tailwind CSS v4. If this project is on v3, upgrade it, or convert the v4-only forms: \`h-(--x)\` becomes \`h-[var(--x)]\` and \`mt-0!\` becomes \`!mt-0\`. Make sure every class still compiles, since a missing one fails without an error.`,
  ];

  const local = (src: string) => `/${info.name}/${src.split("/").pop()}`;
  const imageNotes = images.map((src, i) => {
    const file = src.split("/").pop()!;
    const label = file.replace(/\.\w+$/, "").replace(/-/g, " ");
    const usedIn = sources.filter((f) => f.text.includes(src)).map((f) => `\`${f.path}\``);
    return `${i + 1}. **${label[0].toUpperCase()}${label.slice(1)}**
   - Download: ${src}
   - Save as: \`public${local(src)}\`
   - Used in: ${usedIn.join(", ")}. After saving, change the link there to \`${local(src)}\`.`;
  });
  // Sample photos on other sites; the project should bring its own.
  const samples = [
    ...new Set(all.match(/https:\/\/(?!ui\.d2studio\.dev)[^\s"'`)<{}]+(?:\.(?:png|jpe?g|webp|avif)\b|images\.unsplash\.com)?[^\s"'`)<{}]*/g) ?? []),
  ].filter((u) => /\.(?:png|jpe?g|webp|avif)(?:$|\?)|images\.unsplash\.com/.test(u));

  const sections: [string, string][] = [
    [
      "What it is",
      // The description also covers how the installed package carries its art.
      // Here the images are links and nothing is installed, so that part goes.
      info.description
        .split(/(?<=\.)\s+/)
        .filter((sentence) => !/npx shadcn|\binlin/i.test(sentence))
        .join(" "),
    ],
    ["This project", list(toolNotes(tool, usesNext))],
    ["Install", install.map((step, i) => `${i + 1}. ${step.replace(/\n(?=.)/g, "\n   ")}`).join("\n\n")],
    ...(images.length || samples.length
      ? ([
          [
            images.length ? "Download these images from D2 Studio" : "Images",
            [
              ...(images.length
                ? [
                    `The block needs ${images.length === 1 ? "this image" : `these ${images.length} images`}. Use ${images.length === 1 ? "it" : "them"} exactly as ${images.length === 1 ? "it is" : "they are"}: no placeholders, stock photos or generated versions.`,
                    imageNotes.join("\n\n"),
                    ...(terminal
                      ? [`With a terminal, this downloads ${images.length === 1 ? "it" : "all of them"}:\n\n${fence("bash", images.map((src) => `curl -fsSL --create-dirs -o public${local(src)} ${src}`).join("\n"))}`]
                      : []),
                    "The code below already points at the download links, so the block shows its real art even before you save a copy. If you cannot save files from a link, leave the links as they are and tell me which images still need saving.",
                    ...(inlined
                      ? ["Some comments in the code say this art is inlined. Here it is linked instead."]
                      : []),
                  ]
                : []),
              ...(samples.length
                ? [`The code also shows sample pictures from other sites. Nothing to download. Replace them with this project's own:\n\n${list(samples)}`]
                : []),
            ].join("\n\n"),
          ],
        ] as [string, string][])
      : []),
    [
      "Rules",
      list([
        `The full source is below, ${sources.length === 1 ? "in one file" : `in ${sources.length} files`}. Copy it exactly. Do not summarise it, shorten it, leave parts out or write "rest of code here".`,
        "Do not redesign it. Keep every colour, size, class, animation timing and comment.",
        "Change only the text, links and data, and pass them in as props where the component takes props.",
        "If something here cannot work in this project, say what and why before changing it.",
      ]),
    ],
  ];

  if (usesCn)
    sections.push([
      "The cn helper",
      `If \`${root}lib/utils.ts\` has no \`cn\` yet, add:\n\n${fence(
        "ts",
        `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`,
      )}`,
    ]);

  if (info.tokens.light.length)
    sections.push([
      "Theme colours",
      `The block takes its colours from these shadcn/ui theme variables, so it follows the project's theme. Where the project already defines one, keep the project's value. Add only the missing parts to the global stylesheet. The values here are the ones the block was designed with. Dark mode is the \`dark\` class on \`<html>\`.\n\n${fence(
        "css",
        `:root {\n${info.tokens.light.map((t) => `  ${t}`).join("\n")}\n}\n\n.dark {\n${info.tokens.dark.map((t) => `  ${t}`).join("\n")}\n}\n\n@custom-variant dark (&:where(.dark, .dark *));\n\n@theme inline {\n${info.tokens.light
          .map((t) => t.match(/^--([\w-]+):/)![1])
          .map((name) => `  --color-${name}: var(--${name});`)
          .join("\n")}\n}${usesBorder ? "\n\n@layer base {\n  * {\n    border-color: var(--border);\n  }\n}" : ""}`,
      )}`,
    ]);

  if (info.css)
    sections.push([
      "Extra CSS",
      `The block uses these rules. Add them to the global stylesheet, or its animation will not run.\n\n${fence("css", info.css)}`,
    ]);

  sections.push([
    "Files",
    sources
      .map(({ path, text }) => `### ${path}\n\n${fence(path.split(".").pop() ?? "tsx", text)}`)
      .join("\n\n"),
  ]);

  sections.push([
    "Use it",
    [
      ...(component
        ? [fence("tsx", `import ${byDefault ? component : `{ ${component} }`} from "${importPath}";`)]
        : []),
      placement(info.categories),
      ...(propsType
        ? [`Its props are typed as \`${propsType}\` in \`${entry.path}\`. Fill them with this project's own content.`]
        : takesProps
          ? [`Its props are on \`${component}\` in \`${entry.path}\`, with their types. Fill them with this project's own content. Where the content is data in the file instead, edit that data.`]
          : ["It takes no props. Its content is in the file. Edit that to match this project."]),
    ].join("\n\n"),
  ]);

  sections.push([
    "Check before you finish",
    list([
      `All ${sources.length === 1 ? "of the file is" : `${sources.length} files are`} in place, with nothing left out.`,
      "It looks right in light mode and in dark mode, at 390px and at 1440px wide, with no sideways scroll.",
      ...(images.length ? [`${images.length === 1 ? "The image loads" : `All ${images.length} images load`}.`] : []),
      ...(/prefers-reduced-motion|motion-reduce|useReducedMotion/.test(all)
        ? ["Its motion still calms down when the system asks for reduced motion."]
        : []),
      "There are no errors in the console.",
      `It matches the live version: ${SITE}/blocks/${info.name}`,
    ]),
  ]);

  return `# Add the "${info.title}" block to this project\n\n${sections
    .map(([heading, body]) => `## ${heading}\n\n${body}`)
    .join("\n\n")}\n`;
}
