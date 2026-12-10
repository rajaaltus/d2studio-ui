import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { ProGrid, ProAdCard } from "@/components/blocks/pro-grid";
import { proItemsFor, type CatalogItem } from "@/lib/catalog";
import { proShelfHref } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Templates — D2 Studio",
  description:
    "Whole pages rather than sections: landing pages built from the block library, in React, TypeScript and Tailwind CSS.",
};

// The one template this site hosts itself. It is a page, not a registry item,
// so it is written here rather than pulled from a catalogue — a second one
// would be the moment to give these a data file of their own.
const OWN_TEMPLATES: CatalogItem[] = [
  {
    name: "marketing-grid",
    title: "Marketing Grid",
    subtitle: "Landing",
    description:
      "A landing page laid out as one grid with a 1px gap, so the page colour is only ever seen through the seams between panels.",
    categories: ["landing"],
    tier: "free",
    status: "available",
    image: "/templates/marketing-grid.jpg",
    fit: "cover",
    href: "/templates/marketing-grid",
    external: false,
    keywords: "marketing grid landing page seams panels free",
  },
];

export default function TemplatesPage() {
  // Pro templates are not drawn here; their art only feeds the ad card that
  // sends people to pro for them.
  const proTemplates = proItemsFor("templates", "templates");
  // Most pro templates have no card art shot yet, so only items whose files
  // are on disk feed the mosaic; a missing one would draw a broken image.
  const onDisk = (src?: string) =>
    !src || existsSync(path.join(process.cwd(), "public", src));
  const proArt = proTemplates.filter(
    (item) => onDisk(item.image) && onDisk(item.imageDark),
  );

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <Navigation />
      <div id="main-content" tabIndex={-1} className="outline-none" />

      <section className="mx-auto w-full max-w-7xl border-x">
        <div className="flex flex-col gap-4 px-4 py-16 md:px-10 lg:px-16 lg:py-24">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Whole pages
          </span>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl lg:text-5xl">
            Templates
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            A block is a section; a template is the page it belongs to. Each one
            is assembled from the same registry, so a section you like on a
            template is a section you can install on its own.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl flex-1 border-x border-t">
        <div className="flex flex-col gap-10 p-4 md:p-6">
          <ProGrid items={OWN_TEMPLATES}>
            <ProAdCard
              href={proShelfHref("/blocks", "templates")}
              title={`${proTemplates.length} more templates`}
              subtitle="Full pages built from the Pro block library"
              art={proArt}
            />
          </ProGrid>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
