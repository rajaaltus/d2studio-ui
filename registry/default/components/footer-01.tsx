import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { SakuraPetals } from "./footer-01/sakura-petals";
import { FOOTER_ART_HEIGHT, FOOTER_ART_SRC, FOOTER_ART_WIDTH } from "./footer-01/art";
import { DEFAULT_NIGHT, NightFilter, NightLights, type FooterNight } from "./footer-01/night-art";

/*
 * A site footer over an ink landscape: a mountain town drawn in blue line art,
 * anchored to the bottom, with its sky fading into the page and sakura petals
 * drifting across it on a shared wind.
 *
 * The art travels with the block, inlined as a 1920 wide WebP, so it draws
 * with nothing to host. Pass `art` to serve your own. In dark mode it becomes
 * a night scene: the drawing is inverted into light ink on night paper and
 * dimmed, the foliage is kept dark under a mask so the forest sits in the
 * night with the town, and the street lamps, windows and cars are lit. Art
 * without `night` data is only inverted and dimmed.
 *
 * The text sits over the art's sky only: the content's bottom padding is a
 * share of the art's own height, so the peak always lands under the columns.
 */

export type FooterLink = { label: string; href: string; external?: boolean };
export type FooterSection = { title: string; links: FooterLink[] };
export type FooterArt = {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  /** Dark-mode night data in the art's own pixels: foliage mask and lights. */
  night?: FooterNight;
};

export type Footer01Props = {
  brand?: React.ReactNode;
  tagline?: React.ReactNode;
  copyright?: React.ReactNode;
  sections?: FooterSection[];
  art?: FooterArt;
  /** Draw the drifting petals. On by default. */
  petals?: boolean;
  className?: string;
};

const DEFAULT_ART: FooterArt = {
  src: FOOTER_ART_SRC,
  width: FOOTER_ART_WIDTH,
  height: FOOTER_ART_HEIGHT,
  night: DEFAULT_NIGHT,
};

const DEFAULT_SECTIONS: FooterSection[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Integrations", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Customers", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "#" },
      { label: "Guides", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Help center", href: "#" },
    ],
  },
];

const linkClass =
  "group inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function FooterAnchor({ label, href, external }: FooterLink) {
  if (!external) {
    return (
      <a href={href} className={linkClass}>
        {label}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
      <ArrowUpRight
        aria-hidden
        className="size-3 opacity-50 transition-opacity duration-150 ease-out group-hover:opacity-90"
      />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default function Footer01({
  brand = <span className="text-lg font-semibold tracking-tight text-foreground">D2 Studio</span>,
  tagline = "D2 Studio helps small teams ship calm, well made software, from the first commit to every release after it.",
  copyright = `© ${new Date().getFullYear()} D2 Studio. All rights reserved.`,
  sections = DEFAULT_SECTIONS,
  art = DEFAULT_ART,
  petals = true,
  className,
}: Footer01Props) {
  // The art's height follows the width, with a floor so a phone still shows
  // the mountain and the town (cropped at the sides rather than shrunk).
  const artHeight = `max(17rem, ${((art.height / art.width) * 100).toFixed(2)}vw)`;
  // At the floor the art is drawn wider than a phone; tell srcset so.
  const floorWidth = Math.round((17 * 16 * art.width) / art.height);
  const nightId = `footer-night-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const foliage = art.night?.foliage;

  return (
    <footer
      className={`relative isolate overflow-hidden bg-background ${className ?? ""}`}
      style={{ "--art-h": artHeight } as React.CSSProperties}
    >
      {/*
        In dark mode the art box carries the page background, so the night
        lights that blend (colour-dodge) have an opaque backdrop to blend with.
        The art is drawn over it at the same opacity, so nothing else changes.
      */}
      <div
        aria-hidden
        data-petal-ground
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-(--art-h) [mask-image:linear-gradient(to_bottom,transparent,black_32%)] dark:bg-background"
      >
        <img
          src={art.src}
          srcSet={art.srcSet}
          sizes={`(max-width: ${floorWidth}px) ${floorWidth}px, 100vw`}
          width={art.width}
          height={art.height}
          alt=""
          loading="lazy"
          decoding="async"
          style={foliage ? ({ "--footer-night": `url(#${nightId})` } as React.CSSProperties) : undefined}
          className={`absolute inset-0 h-full w-full object-cover object-bottom dark:opacity-50 ${
            foliage
              ? "dark:[filter:var(--footer-night)]"
              : "dark:[filter:invert(1)_hue-rotate(180deg)_saturate(0.55)]"
          }`}
        />
        {foliage && <NightFilter id={nightId} foliage={foliage} />}
        {art.night && <NightLights id={nightId} art={art.src} width={art.width} height={art.height} night={art.night} />}
      </div>

      {/* Petals drift over the art, under the text. */}
      {petals && <SakuraPetals className="absolute inset-0 -z-[5]" />}

      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-14 pb-[calc(var(--art-h)*0.9)] lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-16 lg:pb-[calc(var(--art-h)*0.86)]">
        <div className="flex flex-col gap-4 lg:col-span-5">
          {brand}
          {tagline && (
            <p className="max-w-xs text-sm leading-relaxed text-pretty text-muted-foreground">{tagline}</p>
          )}
          {copyright && <p className="text-xs text-muted-foreground">{copyright}</p>}
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-5 lg:col-start-8"
        >
          {sections.map((section) => (
            <div key={section.title} className="flex flex-col gap-3">
              <h2 className="text-sm font-medium text-foreground">{section.title}</h2>
              <ul className="flex flex-col gap-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <FooterAnchor {...link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
