import * as React from "react";
import { Bot } from "lucide-react";
import type { PromptTool } from "@/lib/block-prompt";

/**
 * Marks for the tools a prompt can be copied for, in their own colours. v0, Bolt
 * and Cursor are black and white brands, so theirs take the text colour and
 * follow the theme. Paths and colours from @lobehub/icons (MIT); Bolt's is the
 * "b" of its own favicon, without the tile.
 */
const MARKS: Record<Exclude<PromptTool, "any">, { viewBox?: string; fill?: string; d: string }> = {
  v0: {
    d: "M14.252 8.25h5.624c.088 0 .176.006.26.018l-5.87 5.87a1.889 1.889 0 01-.019-.265V8.25h-2.25v5.623a4.124 4.124 0 004.125 4.125h5.624v-2.25h-5.624c-.09 0-.179-.006-.265-.018l5.874-5.875a1.9 1.9 0 01.02.27v5.623H24v-5.624A4.124 4.124 0 0019.876 6h-5.624v2.25zM0 7.5v.006l7.686 9.788c.924 1.176 2.813.523 2.813-.973V7.5H8.25v6.87L2.856 7.5H0z",
  },
  lovable: {
    d: "M7.082 0c3.91 0 7.081 3.179 7.081 7.1v2.7h2.357c3.91 0 7.082 3.178 7.082 7.1 0 3.923-3.17 7.1-7.082 7.1H0V7.1C0 3.18 3.17 0 7.082 0z",
  },
  bolt: {
    viewBox: "3 3 10 10",
    d: "M8.64368 11.7731C7.91976 11.7731 7.20901 11.5147 6.80099 10.9591L6.65707 11.6143L4 13L4.28684 11.6143L6.22186 3H8.59103L7.9066 6.03634C8.45941 5.44199 8.97273 5.22234 9.63083 5.22234C11.0523 5.22234 12 6.1397 12 7.81938C12 9.55074 10.9076 11.7731 8.64368 11.7731ZM9.55186 8.31036C9.55186 9.11144 8.97273 9.71871 8.22249 9.71871C7.8013 9.71871 7.4196 9.56366 7.16952 9.29233L7.53806 7.70309C7.81447 7.43176 8.13036 7.27671 8.49889 7.27671C9.06486 7.27671 9.55186 7.69017 9.55186 8.31036Z",
  },
  "claude-code": {
    fill: "#D97757",
    d: "M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z",
  },
  cursor: {
    d: "M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z",
  },
};

/** Lovable's gradient, as [offset, colour]. */
const LOVABLE_STOPS = [
  [0.25, "#FE7B02"],
  [0.433, "#FE4230"],
  [0.548, "#FE529A"],
  [0.654, "#DD67EE"],
  [0.95, "#4B73FF"],
] as const;

export function AiToolIcon({ tool, className }: { tool: PromptTool; className?: string }) {
  const gradient = React.useId();
  if (tool === "any") return <Bot aria-hidden className={className} />;
  const { viewBox = "0 0 24 24", fill = "currentColor", d } = MARKS[tool];
  const lovable = tool === "lovable";
  return (
    <svg aria-hidden viewBox={viewBox} className={className}>
      {lovable && (
        <defs>
          <radialGradient
            id={gradient}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="matrix(-1 22.49999 -30.45394 -1.3535 14 3)"
          >
            {LOVABLE_STOPS.map(([offset, color]) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
          </radialGradient>
        </defs>
      )}
      <path fill={lovable ? `url(#${gradient})` : fill} fillRule="evenodd" clipRule="evenodd" d={d} />
    </svg>
  );
}
