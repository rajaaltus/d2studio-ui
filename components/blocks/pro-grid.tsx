"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BlockCard } from "./block-card";
import { cn } from "@/lib/utils";
import { PRO_LINK_PROPS } from "@/lib/pro";
import type { CatalogItem } from "@/lib/catalog";

/**
 * A plain wall of catalogue cards, for the routes that show one shelf rather
 * than run a browser over it — illustrations and templates. Items are computed
 * on the server and handed down as data; the client half exists only for the
 * card's tooltips and copy button.
 */
export function ProGrid({
  items,
  className,
  children,
}: {
  items: CatalogItem[];
  className?: string;
  /** Extra cells drawn after the cards, e.g. a ProAdCard. */
  children?: React.ReactNode;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
          className,
        )}
      >
        {items.map((item) => (
          <BlockCard key={item.name} item={item} />
        ))}
        {children}
      </div>
    </TooltipProvider>
  );
}

/**
 * The way off this site and onto the one that sells the thing. A hairline of
 * the brand gradient rather than a filled button: it sits at the end of a wall
 * of art and should read as the next step, not compete with what is above it.
 */
export function ProCta({
  href,
  children,
  label,
}: {
  href: string;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <a
      href={href}
      {...PRO_LINK_PROPS}
      className="group/cta relative inline-flex items-center gap-2 rounded-lg p-px transition-transform duration-150 ease-out active:scale-[0.98]"
    >
      {/* The gradient is the border: a padded parent painted with it, and an
          opaque child sitting on top of all but one pixel of it. */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-lg opacity-60 transition-opacity duration-200 ease-out group-hover/cta:opacity-100"
        style={{ backgroundImage: "var(--d2-flash-gradient)" }}
      />
      <span className="relative inline-flex items-center gap-2 rounded-[7px] bg-background px-4 py-2.5 text-sm font-medium">
        {children}
        <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 ease-out group-hover/cta:-translate-y-px group-hover/cta:translate-x-px" />
      </span>
      {label && <span className="sr-only">{label}</span>}
    </a>
  );
}

/**
 * A grid cell that sells the shelf rather than one item: same frame as a
 * BlockCard so it sits in the wall as a peer, with a mosaic of pro art in the
 * preview slot and a single link off to pro.
 */
export function ProAdCard({
  href,
  title,
  subtitle,
  art,
}: {
  href: string;
  title: string;
  subtitle: string;
  art: CatalogItem[];
}) {
  const tiles = art.slice(0, 4);

  return (
    <a
      href={href}
      {...PRO_LINK_PROPS}
      className="group relative flex flex-col gap-3 rounded-xl border bg-neutral-100/80 p-1 shadow-[0_1px_1px_0_oklch(0.145_0_0/0.04),0_1px_2px_0_oklch(0.145_0_0/0.03)] transition-colors duration-200 hover:border-foreground/12 dark:bg-neutral-800/50 dark:shadow-[0_1px_1px_0_oklch(0.145_0_0/0.25),0_1px_2px_0_oklch(0.145_0_0/0.2)] dark:hover:border-foreground/15"
    >
      {/* Concentric with BlockCard: 12px card, 5px inset, so 7px here. */}
      <div className="relative aspect-video w-full overflow-hidden rounded-[7px] border bg-muted">
        {/* The mosaic fits however much art exists: one shot fills the slot,
            two or three split it, four make a 2x2. */}
        <div
          className={cn(
            "absolute inset-0 grid gap-px opacity-40 transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.02] group-hover:opacity-55",
            tiles.length === 2 || tiles.length === 3 ? "grid-cols-2" : "",
            tiles.length >= 4 ? "grid-cols-2 grid-rows-2" : "",
          )}
        >
          {tiles.map((item) => (
            <div key={item.name} className="relative overflow-hidden">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="16vw"
                className={cn("object-cover object-top", item.imageDark && "dark:hidden")}
              />
              {item.imageDark && (
                <Image
                  src={item.imageDark}
                  alt=""
                  fill
                  sizes="16vw"
                  className="hidden object-cover object-top dark:block"
                />
              )}
            </div>
          ))}
        </div>

        {/* A wash so the copy reads over any art. */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <span className="inline-flex items-center rounded-md bg-background/85 p-px backdrop-blur">
            <span
              className="rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-transparent"
              style={{
                backgroundImage: "var(--d2-flash-gradient)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
            >
              D2 Pro
            </span>
          </span>
          <p className="text-balance text-base font-semibold tracking-tight">
            {title}
          </p>
          <span className="relative inline-flex items-center rounded-lg p-px">
            <span
              aria-hidden
              className="absolute inset-0 rounded-lg opacity-60 transition-opacity duration-200 ease-out group-hover:opacity-100"
              style={{ backgroundImage: "var(--d2-flash-gradient)" }}
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-[7px] bg-background px-3 py-1.5 text-xs font-medium">
              Visit D2 Pro
              <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px" />
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-0.5 px-1 pb-1">
        <span className="inline-flex items-center gap-1 text-sm font-semibold leading-tight">
          More on D2 Pro
          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px" />
        </span>
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      </div>
    </a>
  );
}
