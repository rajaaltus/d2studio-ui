"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type DocsNavGroup = {
  title: string;
  items: { id: string; label: string }[];
};

export type DocsRailItem = { id: string; label: string; icon: React.ReactNode };

// How far below the viewport top a heading must pass to count as "reading it":
// the sticky header is 64px, plus a little air.
const READ_LINE = 120;

/** The id of the section being read: the last heading above the read line. */
function useScrollSpy(ids: string[]) {
  const [active, setActive] = React.useState(ids[0]);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActive(ids[ids.length - 1]);
        return;
      }
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= READ_LINE) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}

/**
 * Slides one marker to the active link (transform + height, measured) instead
 * of a highlight that blinks from one link to the next, so the eye can follow
 * where it went. First placement lands without a tween.
 */
function useSlidingMarker(active: string) {
  const containerRef = React.useRef<HTMLElement>(null);
  const markerRef = React.useRef<HTMLSpanElement>(null);
  const placed = React.useRef(false);

  React.useLayoutEffect(() => {
    const container = containerRef.current;
    const marker = markerRef.current;
    const link = container?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!container || !marker || !link) return;

    // An absolute child's top:0 sits inside the border, so take the border off.
    const top =
      link.getBoundingClientRect().top -
      container.getBoundingClientRect().top -
      container.clientTop;
    const write = () => {
      marker.style.transform = `translateY(${top}px)`;
      marker.style.height = `${link.offsetHeight}px`;
      marker.style.opacity = "1";
    };

    if (placed.current) {
      write();
    } else {
      const prev = marker.style.transition;
      marker.style.transition = "none";
      write();
      void marker.offsetHeight;
      marker.style.transition = prev;
      placed.current = true;
    }
  }, [active]);

  return { containerRef, markerRef };
}

/** Grouped table of contents on a hairline rail. Used for "On this page". */
export function DocsNav({ groups }: { groups: DocsNavGroup[] }) {
  const ids = React.useMemo(
    () => groups.flatMap((g) => g.items.map((i) => i.id)),
    [groups],
  );
  const active = useScrollSpy(ids);
  const { containerRef, markerRef } = useSlidingMarker(active);

  return (
    <nav
      ref={containerRef}
      aria-label="Documentation"
      className="relative space-y-7 border-l text-sm"
    >
      <span
        ref={markerRef}
        aria-hidden
        className="docs-nav-bar pointer-events-none absolute -left-px top-0 w-px bg-foreground opacity-0"
      />
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 pl-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground/70">
            {group.title}
          </p>
          <ul>
            {group.items.map((item) => {
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    data-id={item.id}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "block py-1.5 pl-4 pr-2 transition-colors duration-150 ease-out",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * Flat icon rail in one bordered container, no group headings. The active row
 * gets a blue pill that slides between links.
 */
export function DocsRail({ items }: { items: DocsRailItem[] }) {
  const ids = React.useMemo(() => items.map((i) => i.id), [items]);
  const active = useScrollSpy(ids);
  const { containerRef, markerRef } = useSlidingMarker(active);

  return (
    <nav
      ref={containerRef}
      aria-label="Documentation"
      // Fill is neutral-100/60 written solid over the page.
      // Light: 0.985 + 0.6 × (0.97 − 0.985) = 0.976.
      // Dark mirrors it with neutral-800 over the dark page:
      // 0.19 + 0.6 × (0.269 − 0.19) = 0.237.
      className="relative rounded-xl border bg-[oklch(0.976_0_0)] p-1.5 text-sm dark:bg-[oklch(0.237_0_0)]"
    >
      <span
        ref={markerRef}
        aria-hidden
        className="docs-nav-bar pointer-events-none absolute inset-x-1.5 top-0 rounded-lg bg-blue-500/10 opacity-0 dark:bg-blue-400/15"
      />
      <ul className="relative flex flex-col gap-0.5">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id} className="relative">
              <a
                href={`#${item.id}`}
                data-id={item.id}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors duration-150 ease-out [&_svg]:size-4 [&_svg]:shrink-0",
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-muted-foreground hover:text-foreground [&_svg]:text-muted-foreground/80",
                )}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
