import { notFound } from "next/navigation";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Navigation } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { PreviewWrapper } from "@/components/preview/preview-wrapper";
import { AutoHeightFrame } from "@/components/preview/auto-height-frame";
import { Badge } from "@/components/ui/badge";
import { SHELVED, findBlock } from "@/lib/blocks";
import { promptInfo } from "@/lib/block-prompt-info";

type Shelf = "blocks";

// The /blocks detail page. /components/<name> has its own docs page
// (app/components/[name]/page.tsx); this stays keyed by shelf so another
// gallery-style shelf can reuse it. Its back link lives in the floating dock.

export const shelfParams = (shelf: Shelf) =>
  SHELVED.filter((b) => b.shelf === shelf).map((b) => ({ name: b.name }));

export async function shelfMetadata(params: Promise<{ name: string }>) {
  const block = findBlock((await params).name);
  if (!block) return {};
  return { title: block.title, description: block.description };
}

/**
 * The built item, read off disk. It is what the install command actually
 * serves, so the Code tab shows the shipped file rather than the working tree,
 * and `type` decides whether the preview loads from ui/ or components/ without
 * that being written down a second time in lib/blocks.ts.
 */
async function builtItem(name: string) {
  try {
    const raw = await readFile(
      path.join(process.cwd(), "public", "r", `${name}.json`),
      "utf8",
    );
    const item = JSON.parse(raw) as {
      type: string;
      files: { path: string; content: string }[];
      dependencies?: string[];
      registryDependencies?: string[];
    };
    const source =
      item.files.length === 1
        ? item.files[0].content
        : item.files.map((f) => `// ${f.path}\n\n${f.content}`).join("\n\n");
    // Paths as they land in a project, for the Code tab's zip download.
    const files = item.files.map((f) => ({
      path: f.path.replace(/^registry\/default\//, ""),
      content: f.content,
    }));
    return {
      kind: item.type === "registry:ui" ? "ui" : "component",
      source,
      files,
      packages: item.dependencies ?? [],
      needs: item.registryDependencies ?? [],
    };
  } catch {
    return { kind: "component", source: undefined, files: undefined, packages: [], needs: [] };
  }
}

export async function ItemPage({ name, shelf }: { name: string; shelf: Shelf }) {
  const block = findBlock(name);
  if (!block || block.shelf !== shelf) notFound();

  const { kind, source, files, packages, needs } = await builtItem(block.name);
  // A block that draws nothing without props (button-beam) gets a site-only demo,
  // the same examples/ route the primitives' docs use.
  const hasDemo = existsSync(
    path.join(process.cwd(), "registry", "default", "examples", `${block.name}-demo.tsx`),
  );
  const previewType = hasDemo ? "example" : kind;
  const comingSoon = block.status === "coming_soon";
  const prompt =
    files?.length && !comingSoon ? await promptInfo(block, files, packages, needs) : undefined;
  // A footer is a full-bleed page section: no gutter in the preview, and full
  // screen pins it to the foot of the screen.
  const fullBleed = block.categories.includes("footer");

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Navigation />
      <div id="main-content" tabIndex={-1} className="outline-none" />

      {/* Preview Section */}
      <section className="w-full">
        <PreviewWrapper
          componentName={block.name}
          // The name leads the toolbar, before the tier tag, rather than taking
          // a header row of its own.
          title={
            <>
              <h1 className="truncate font-sans text-sm font-medium">{block.title}</h1>
              {comingSoon && <Badge variant="secondary">Code Coming Soon</Badge>}
            </>
          }
          code={comingSoon ? undefined : source}
          files={comingSoon ? undefined : files}
          prompt={prompt}
          codeStatus={block.status}
          minHeight={`${block.previewHeight ?? 600}px`}
          // A footer sits at the foot of the page, so full screen pins it there.
          stageAlign={fullBleed ? "end" : "start"}
        >
          <AutoHeightFrame
            src={`/preview/${block.name}?type=${previewType}${fullBleed ? "&layout=bleed" : ""}`}
            title={`Preview for ${block.name}`}
            minHeight={block.previewHeight}
          />
        </PreviewWrapper>
      </section>

      <SiteFooter />
    </div>
  );
}
