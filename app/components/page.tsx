import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProCta } from "@/components/blocks/pro-grid";
import { InstallCommand } from "@/components/docs/install-command";
import { H2, Lead, P, Section } from "@/components/docs/prose";
import { proItemsFor } from "@/lib/catalog";
import { FRAME_INNER, FRAME_SHELL } from "@/lib/frame";
import { proShelfHref } from "@/lib/pro";
import { cn } from "@/lib/utils";
import { COMPONENT_GROUPS, COMPONENT_ORDER } from "@/lib/components-docs";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Every shadcn/ui primitive, served from the @d2 registry, with live previews, source and install commands. Plus pro components for React and Tailwind CSS.",
};

// The overview is the index the rail summarises: one visual row per group, so a
// reader who does not know the name of what they want can find it by shape.
export default function ComponentsPage() {
  const pro = proItemsFor(
    "components",
    "components",
    COMPONENT_ORDER.map((c) => c.name),
  );

  return (
    <div className="px-4 py-10 md:px-8 lg:py-12">
      <article className="min-w-0 space-y-14">
        <Section id="introduction">
          <h1 className="mb-4 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {COMPONENT_ORDER.length} components
          </h1>
          <div className="max-w-2xl space-y-5">
            <Lead>
              Every shadcn/ui primitive, installed from{" "}
              <code className="font-mono text-foreground">@d2</code>. Each page
              has a live preview, the source and the install command.
            </Lead>
            <InstallCommand args="add @d2/button @d2/card" />
          </div>
        </Section>

        {COMPONENT_GROUPS.map((group) => (
          <Section key={group.slug} id={group.slug}>
            <H2 id={group.slug}>{group.label}</H2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {group.items.map((c) => (
                <Link
                  key={c.name}
                  href={`/components/${c.name}`}
                  className="group flex flex-col gap-2 rounded-xl border bg-neutral-100/80 p-1 shadow-[0_1px_1px_0_oklch(0.145_0_0/0.04),0_1px_2px_0_oklch(0.145_0_0/0.03)] transition-[border-color,scale] duration-150 hover:border-foreground/12 dark:hover:border-foreground/15 active:scale-[0.99] dark:bg-neutral-800/50 dark:shadow-[0_1px_1px_0_oklch(0.145_0_0/0.25),0_1px_2px_0_oklch(0.145_0_0/0.2)]"
                >
                  {/* Same build as the /blocks card. Concentric corners: the
                      card is rounded-xl (12px) and the preview sits 5px in
                      (1px border + 4px padding), so 12 - 5 = 7px. */}
                  <div className="relative aspect-video overflow-hidden rounded-[7px] border bg-gradient-to-b from-muted/40 to-muted shadow-[0_1px_2px_0_oklch(0.205_0_0/0.04),0_1px_1px_0_oklch(0.205_0_0/0.03)] dark:shadow-[0_1px_2px_0_oklch(0.145_0_0/0.25),0_1px_1px_0_oklch(0.145_0_0/0.2)]">
                    {/* Light art in the light theme, dark art in the dark one. */}
                    {[
                      { src: c.image, theme: c.imageDark ? "dark:hidden" : "" },
                      ...(c.imageDark
                        ? [{ src: c.imageDark, theme: "hidden dark:block" }]
                        : []),
                    ].map((art) => (
                      <Image
                        key={art.src}
                        src={art.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
                        className={`object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] ${art.theme}`}
                      />
                    ))}
                  </div>
                  <p className="px-1 pb-1 text-sm font-semibold leading-tight">
                    {c.title}
                  </p>
                </Link>
              ))}
            </div>
          </Section>
        ))}

        {/* Pro is one card at the foot of the page, not a list of its items. */}
        {pro.length > 0 && (
          <Section id="pro">
            <div className={FRAME_SHELL}>
              <div
                className={cn(
                  FRAME_INNER,
                  "flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8",
                )}
              >
                <div className="max-w-xl space-y-2">
                  <H2 id="pro">{pro.length} more on D2 Pro</H2>
                  <P>
                    Sliders, pickers, toggles and other controls, built by hand.
                  </P>
                </div>
                <div className="shrink-0">
                  <ProCta href={proShelfHref("/blocks", "components-docs")}>
                    Browse Pro
                  </ProCta>
                </div>
              </div>
            </div>
          </Section>
        )}
      </article>
    </div>
  );
}
