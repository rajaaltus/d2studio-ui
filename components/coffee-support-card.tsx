import type { CSSProperties } from "react";
import { BmcTvButton } from "@/components/icons/bmc-tv-button";
import { GithubTvButton } from "@/components/icons/github-tv-button";

type CoffeeSupportCardProps = {
  pitch: string;
  emphasis?: string;
  quote: string;
  author: string;
  bmcHref?: string;
  githubHref?: string;
};

export function CoffeeSupportCard({
  pitch,
  emphasis = "Your support truly makes a difference.",
  quote,
  author,
  bmcHref = "https://buymeacoffee.com/godwindev",
  githubHref,
}: CoffeeSupportCardProps) {
  const gridCols = githubHref
    ? "sm:grid-cols-[3fr_1fr_1fr]"
    : "sm:grid-cols-[3fr_2fr]";

  const patternStyle: CSSProperties = {
    backgroundImage:
      "radial-gradient(ellipse farthest-corner at 7px 7px, var(--pattern-fg), var(--pattern-fg) 50%, transparent 50%)",
    backgroundSize: "7px 7px",
    backgroundRepeat: "repeat",
    backgroundAttachment: "fixed",
  };

  const chipShellClass =
    // Dark in both themes: the chips are hardware, not themed surfaces.
    "relative rounded-xl p-2 ring-1 ring-inset ring-neutral-50/5 bg-gradient-to-br from-neutral-800/90 via-neutral-900 to-neutral-950 shadow-[inset_0_1px_0_oklch(0.985_0_0/0.06),inset_0_-1px_0_oklch(0.145_0_0/0.6),0_6px_18px_-8px_oklch(0.145_0_0/0.6)]";

  const chipPin = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 size-1 rounded-full bg-neutral-50/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1 size-1 rounded-full bg-neutral-50/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 bottom-1 size-1 rounded-full bg-neutral-50/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 bottom-1 size-1 rounded-full bg-neutral-50/15"
      />
    </>
  );

  const chipLabelClass =
    "relative rounded-md px-5 py-1.5 text-xs ring-1 ring-inset bg-gradient-to-b from-neutral-800/90 to-neutral-950 text-neutral-400 ring-neutral-50/5 shadow-[inset_0_1px_0_oklch(0.985_0_0/0.04),0_2px_8px_-2px_oklch(0.145_0_0/0.5)]";

  const labelBolts = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1/2 size-1 -translate-y-1/2 rounded-full bg-neutral-50/20 shadow-[inset_0_-0.5px_0_oklch(0.145_0_0/0.4),0_0.5px_0_oklch(0.985_0_0/0.06)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1/2 size-1 -translate-y-1/2 rounded-full bg-neutral-50/20 shadow-[inset_0_-0.5px_0_oklch(0.145_0_0/0.4),0_0.5px_0_oklch(0.985_0_0/0.06)]"
      />
    </>
  );

  return (
    // `dark` scopes the dark theme tokens and `dark:` variants to this
    // section, so it reads as dark in both site themes.
    <section className="dark w-full max-w-7xl border-x border-t mx-auto bg-background text-foreground [--pattern-fg:var(--color-neutral-50)]/10">
      <div
        className={`grid grid-cols-1 divide-y ${gridCols} sm:divide-x sm:divide-y-0`}
      >
        <div className="flex items-center justify-center px-4 py-10 lg:px-8">
          <div className="max-w-md text-center">
            <p className="text-sm text-muted-foreground">
              {pitch}
              {emphasis && (
                <span className="block mt-1 text-foreground/80">
                  {emphasis}
                </span>
              )}
            </p>
            <blockquote
              className="mt-5 pt-4 text-xs italic text-muted-foreground/80"
              style={{
                backgroundImage:
                  "linear-gradient(to right, var(--border) 3px, transparent 3px)",
                backgroundSize: "7px 1px",
                backgroundRepeat: "repeat-x",
                backgroundPosition: "top",
              }}
            >
              &ldquo;{quote}&rdquo;
              <footer className="mt-2 not-italic text-[10px] uppercase tracking-[0.25em] text-muted-foreground/60">
                — {author}
              </footer>
            </blockquote>
          </div>
        </div>
        {githubHref && (
          <div
            className="flex flex-col items-center justify-center gap-3 px-8 py-10"
            style={patternStyle}
          >
            <div className={chipShellClass}>
              {chipPin}
              <GithubTvButton href={githubHref} />
            </div>
            <span className={chipLabelClass}>
              {labelBolts}
              Github
            </span>
          </div>
        )}
        <div
          className="flex flex-col items-center justify-center gap-3 px-8 py-10"
          style={patternStyle}
        >
          <div className={chipShellClass}>
            {chipPin}
            <BmcTvButton href={bmcHref} />
          </div>
          <span className={chipLabelClass}>
            {labelBolts}
            buy me a coffee
          </span>
        </div>
      </div>
    </section>
  );
}
