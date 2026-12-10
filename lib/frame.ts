// The double frame the /blocks card draws, shared by the site's other cards:
// an outer shell with 4px padding and an inner panel inside it.
//
// Concentric radius: 12px outer − 4px padding − 1px border = 7px inner.
// The outer shadow is the site's two tight layers plus one wide, faint one,
// in both themes.

/** Outer shell for a card that is not itself a link. */
export const FRAME_SHELL =
  "rounded-xl border bg-neutral-100/80 p-1 shadow-[0_1px_1px_0_oklch(0.145_0_0/0.04),0_1px_2px_0_oklch(0.145_0_0/0.03),0_4px_12px_-2px_oklch(0.145_0_0/0.04)] dark:bg-neutral-800/50 dark:shadow-[0_1px_1px_0_oklch(0.145_0_0/0.25),0_1px_2px_0_oklch(0.145_0_0/0.2),0_4px_12px_-2px_oklch(0.145_0_0/0.3)]";

/** Outer shell for a card that is a link: adds the hover border and press. */
export const FRAME_OUTER = `group block ${FRAME_SHELL} transition-[border-color,transform] duration-150 ease-out hover:border-foreground/12 active:scale-[0.99] dark:hover:border-foreground/15`;

/** Inner panel. */
export const FRAME_INNER =
  "rounded-[7px] border bg-background p-4 shadow-[0_1px_2px_0_oklch(0.205_0_0/0.04),0_1px_1px_0_oklch(0.205_0_0/0.03)] dark:shadow-[0_1px_2px_0_oklch(0.145_0_0/0.25),0_1px_1px_0_oklch(0.145_0_0/0.2)]";
