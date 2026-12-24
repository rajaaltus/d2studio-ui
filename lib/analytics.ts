/**
 * Sends a GA4 event through the gtag that `components/google-analytics.tsx`
 * loads. Does nothing where GA is not loaded: local dev, a missing
 * measurement id, or a visitor who blocks it.
 *
 * Report on the parameters in GA4 by registering each once as an event-scoped
 * custom dimension (Admin > Custom definitions). They collect from then on.
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type Events = {
  /** A prompt copied from a block page's "Copy prompt" menu. */
  copy_prompt: { block: string; tool: string };
  /** An `npx shadcn add` command copied, from the block page or its card. */
  copy_install: { block: string; source: "page" | "card" };
};

export function track<E extends keyof Events>(event: E, params: Events[E]) {
  try {
    window.gtag?.("event", event, params);
  } catch {
    /* analytics must never break the action it measures */
  }
}
