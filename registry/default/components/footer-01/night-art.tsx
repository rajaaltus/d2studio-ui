import * as React from "react";
import {
  NIGHT_CARS,
  NIGHT_FOLIAGE_SRC,
  NIGHT_HILLTOP_WINDOWS,
  NIGHT_LAMPS,
  NIGHT_TREES,
  NIGHT_WINDOWS,
  type NightCar,
  type NightLamp,
  type NightTree,
} from "./night";

/*
 * The dark-mode night scene for footer-01's art: a filter that turns the ink
 * drawing into a night scene, and a layer of static lights over it.
 *
 * Both are registered to the art the way the <img> draws it, object-cover
 * anchored to the bottom centre. The filter's foliage mask is an feImage with
 * preserveAspectRatio "xMidYMax slice", and the lights are an SVG whose viewBox
 * is the art's own pixel grid with the same "xMidYMax slice". That is exactly
 * object-fit: cover with object-position: bottom, so every light stays on its
 * lamp, window or car at any width, including phones where the sides crop.
 */

export type FooterNight = {
  /**
   * Foliage mask, same aspect as the art. Red marks the canopy core, where
   * foliage flecks stay lit; green marks the ink of canopy edges, trunks and
   * branches, which is taken to the dark of the walls; blue marks the other
   * dense ink outside the canopy (unlit window glass, rooftop shrubs) that
   * inverting would leave pale. Blue gets the canopy's mapping and no uplight.
   */
  foliage?: string;
  lamps?: NightLamp[];
  /** Big trees lit from a light at the trunk base. */
  trees?: NightTree[];
  /** [x, y, width, height] in art pixels: the town's windows, lit as glass. */
  windows?: [number, number, number, number][];
  /** Distant windows, same form, drawn as small flat points of light. */
  hilltopWindows?: [number, number, number, number][];
  cars?: NightCar[];
};

export const DEFAULT_NIGHT: FooterNight = {
  foliage: NIGHT_FOLIAGE_SRC,
  lamps: NIGHT_LAMPS,
  trees: NIGHT_TREES,
  windows: NIGHT_WINDOWS,
  hilltopWindows: NIGHT_HILLTOP_WINDOWS,
  cars: NIGHT_CARS,
};

/*
 * Night palette. The ink and paper tones come from the original dark
 * treatment (invert, hue-rotate 180deg, saturate 0.55), measured on the art:
 * paper becomes a warm near black, ink a cool blue grey. Lights are warm,
 * never pure white; tail lights a red that sits inside sRGB.
 */
const LAMP_CORE = "oklch(0.95 0.045 88)";
const LAMP_GLOW = "oklch(0.86 0.11 80)";
const WINDOW_PANE = "oklch(0.84 0.12 75)";
const WINDOW_GLOW = "oklch(0.76 0.14 62)";
/*
 * The town's windows, lit as glass seen from outside: a room's light is
 * strongest across the middle of the pane and falls off toward the frame, a
 * step dimmer and warmer, so a pane is never one flat block. The fill is laid
 * at partial strength, then overlay-blended light on top brings the art's own
 * glass detail (reflections, curtains) back through it.
 *
 * Overlay pulls hue toward red and adds chroma, so the inputs sit at hue 83 to
 * 85 and the overlay is nearly neutral (C 0.045): measured on screen, the
 * blended glass lands at hue about 74 (the old flat pane measured 73), chroma
 * about 0.09, lightness about 0.6 across the middle (the flat pane read 0.75)
 * and about 0.47 at the frame. Lightness carries the falloff; hue holds.
 */
const WINDOW_LIGHT = "oklch(0.8 0.11 83)";
const WINDOW_LIGHT_EDGE = "oklch(0.66 0.11 77)";
const WINDOW_OVERLAY = "oklch(0.76 0.045 85)";
const WINDOW_FILL_OPACITY = 0.38;
const WINDOW_OVERLAY_OPACITY = 0.85;
const HEAD_CORE = "oklch(0.96 0.03 95)";
const HEAD_GLOW = "oklch(0.9 0.06 90)";
/**
 * Headlight beam on the road: the glow's hue and lightness where it leaves the
 * lamps, warming and dimming a step toward the street lamps' amber as it falls
 * off, the way a beam reads on asphalt. Both sit well inside sRGB.
 */
const BEAM_NEAR = "oklch(0.9 0.06 88)";
const BEAM_FAR = "oklch(0.84 0.08 82)";
const TAIL_CORE = "oklch(0.63 0.22 25)";
const TAIL_GLOW = "oklch(0.58 0.2 25)";
const UPLIGHT_CORE = "oklch(0.93 0.07 82)";
const UPLIGHT_GLOW = "oklch(0.8 0.13 70)";
/**
 * The uplight wash is colour-dodged, which multiplies saturation: a low chroma
 * warm white lands as warm light on the leaves rather than a red cast.
 */
const UPLIGHT_WASH = "oklch(0.8 0.07 76)";
/**
 * Where the trunk base sits in an uplight wash's box: the box spans base -
 * reach to base + 0.2 * reach, so the base is 1 / 1.2 of the way down.
 */
const WASH_BASE = 1 / 1.2;

/*
 * Foliage at night. Inverting the drawing turns dense blue canopy pale, as if
 * frosted, while the houses and the peak (mostly paper) go dark. Under the
 * mask's red channel the canopy is mapped the other way round: its ink becomes
 * the same near black as the houses' walls and its paper flecks become the
 * same blue grey as their lines, at 80%. Under the green channel (the ink of
 * canopy edges, trunks and branches, which inverting would draw as white
 * outlines) everything is taken to the wall dark. With t = (0.98 - R) / 0.94
 * the ink amount:
 *   out = paper + 0.8 * (1 - t) * (line - paper),  per channel,
 * with paper = (15.1, 11.2, 5.2) / 255 and line = (182.4, 203.3, 230.6) / 255.
 */
const FOLIAGE_MATRIX = [
  "0.5585 0 0 0 0.0368",
  "0.6412 0 0 0 0.0183",
  "0.7522 0 0 0 -0.0097",
  "0 0 0 1 0",
].join(" ");

/*
 * The trees' own night dark: their canopy ink, edges, trunks and branches
 * (the mask's red and green). The original treatment gives the paper, and so
 * the walls and night sky, rgb(15 11 5): the wall dark. Taken to it the trees
 * read as holes cut in the picture, so they sit a step lighter, 12% of the
 * way from the wall dark toward the line colour: a soft night shade the
 * flecks and uplights still read against. Walls, sky, glass and shrubs keep
 * the wall dark.
 */
const TREE_DARK = "rgb(35 34 32)";
/**
 * FOLIAGE_MATRIX's mapping with paper = TREE_DARK = (35.2, 34.3, 32.2) / 255
 * in place of the wall dark; the line colour and the 80% are unchanged.
 */
const TREE_MATRIX = [
  "0.4914 0 0 0 0.1183",
  "0.5642 0 0 0 0.1118",
  "0.6620 0 0 0 0.1000",
  "0 0 0 1 0",
].join(" ");

export function NightFilter({ id, foliage }: { id: string; foliage: string }) {
  return (
    <svg
      aria-hidden
      width="0"
      height="0"
      className="pointer-events-none absolute"
      focusable="false"
    >
      <filter
        id={id}
        x="0"
        y="0"
        width="1"
        height="1"
        primitiveUnits="objectBoundingBox"
        colorInterpolationFilters="sRGB"
      >
        {/* The original treatment: invert(1) hue-rotate(180deg) saturate(0.55). */}
        <feComponentTransfer in="SourceGraphic" result="inverted">
          <feFuncR type="table" tableValues="1 0" />
          <feFuncG type="table" tableValues="1 0" />
          <feFuncB type="table" tableValues="1 0" />
        </feComponentTransfer>
        <feColorMatrix
          in="inverted"
          type="hueRotate"
          values="180"
          result="rotated"
        />
        <feColorMatrix
          in="rotated"
          type="saturate"
          values="0.55"
          result="ink"
        />

        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values={FOLIAGE_MATRIX}
          result="canopy"
        />
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values={TREE_MATRIX}
          result="treeCanopy"
        />

        {/* Same cover math as the <img>: object-fit cover, anchored bottom centre. */}
        <feImage
          href={foliage}
          x="0"
          y="0"
          width="1"
          height="1"
          preserveAspectRatio="xMidYMax slice"
          result="maskImage"
        />
        {/*
          Alpha from the red channel (canopy core), from the blue (dense ink
          outside the canopy: glass and shrubs, mapped like the canopy so they
          go dark with light frames, but to the wall dark), and from the green
          (edges, trunks).
        */}
        <feColorMatrix
          in="maskImage"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"
          result="treeCoreMask"
        />
        <feColorMatrix
          in="maskImage"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0"
          result="glassMask"
        />
        <feColorMatrix
          in="maskImage"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0"
          result="edgeMask"
        />
        <feFlood floodColor={TREE_DARK} result="treeDark" />
        <feComposite
          in="treeDark"
          in2="edgeMask"
          operator="in"
          result="darkEdges"
        />
        <feComposite in="darkEdges" in2="ink" operator="over" result="night" />
        <feComposite
          in="canopy"
          in2="glassMask"
          operator="in"
          result="maskedGlass"
        />
        <feComposite
          in="maskedGlass"
          in2="night"
          operator="over"
          result="nightGlass"
        />
        <feComposite
          in="treeCanopy"
          in2="treeCoreMask"
          operator="in"
          result="maskedTrees"
        />
        <feComposite in="maskedTrees" in2="nightGlass" operator="over" />
      </filter>
    </svg>
  );
}

function Glow({ id, color }: { id: string; color: string }) {
  // A soft falloff close to a Gaussian, so a light has no visible edge.
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity="1" />
      <stop offset="0.2" stopColor={color} stopOpacity="0.62" />
      <stop offset="0.45" stopColor={color} stopOpacity="0.24" />
      <stop offset="0.7" stopColor={color} stopOpacity="0.07" />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

export function NightLights({
  id,
  art,
  artRef,
  width,
  height,
  night,
}: {
  id: string;
  /** The art's src, so the uplight wash can land on its ink and not the gaps. */
  art?: string;
  /**
   * The id of an SVG <image> of the art already in the document, drawn at
   * 0 0 width height. The masks below reuse it with <use>, so the art's bytes
   * are in the page once. Without it, the art is defined here once instead.
   */
  artRef?: string;
  width: number;
  height: number;
  night: FooterNight;
}) {
  const {
    foliage,
    lamps = [],
    trees = [],
    windows = [],
    hilltopWindows = [],
    cars = [],
  } = night;
  const allWindows = [...windows, ...hilltopWindows];
  if (!lamps.length && !trees.length && !allWindows.length && !cars.length)
    return null;
  // Every mask that reads the art's ink uses one <image> of it: a data URL
  // repeated per mask would ship the whole picture again each time.
  const artId = artRef ?? `${id}-art`;
  const ownArt = !artRef && art;
  const hasArt = Boolean(artRef || art);
  const lamp = `${id}-lamp`;
  const win = `${id}-window`;
  const head = `${id}-head`;
  const tail = `${id}-tail`;
  const beam = `${id}-beam`;
  const up = `${id}-up`;
  const upWash = `${id}-up-wash`;
  const treeMask = `${id}-tree-mask`;
  const treeWhite = `${id}-tree-white`;
  const inkMask = `${id}-ink-mask`;
  const inkOnly = `${id}-ink-only`;
  const gapMask = `${id}-gap-mask`;
  const gapOnly = `${id}-gap-only`;
  const gapShade = `${id}-gap-shade`;
  const glassMask = `${id}-glass-mask`;
  const glassOnly = `${id}-glass-only`;
  const paneLight = `${id}-pane-light`;
  const panes = `${id}-panes`;

  // Each uplight's wash: it reaches from the base up through the trunk and
  // well into the crown, which a light from below lights from underneath.
  const washes = trees.map(({ x, base, canopy, spread }) => {
    const trunk = base - canopy;
    const reach = trunk + Math.max(trunk * 1.6, spread * 1.25);
    return { x, cy: base - reach * 0.4, rx: spread, ry: reach * 0.6 };
  });

  const frame = {
    "aria-hidden": true,
    focusable: "false",
    viewBox: `0 0 ${width} ${height}`,
    preserveAspectRatio: "xMidYMax slice",
  } as const;

  return (
    <>
      {trees.length > 0 && foliage && hasArt && (
        /*
         * The crown's interior behind a lit tree. The art fills the gaps
         * between branches with a light blue wash, which the night filter
         * draws grey blue; behind branches lit warm from below, those gaps
         * read as pale holes. Where the uplight reaches, they are shaded to
         * the trees' own dark (normal blend, under the light), with the wash's own
         * falloff, so the lit branches stand against a dark crown and the
         * unlit top of the tree keeps its texture.
         */
        <svg
          {...frame}
          className="absolute inset-0 hidden h-full w-full dark:block"
        >
          <defs>
            {/* The inverse of the ink mask: white on gaps and paper, black on strokes. */}
            <filter id={gapOnly} colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="6 0 0 0 -0.6  6 0 0 0 -0.6  6 0 0 0 -0.6  0 0 0 1 0"
              />
            </filter>
            <mask
              id={gapMask}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={width}
              height={height}
            >
              <use
                href={`#${artId}`}
                filter={`url(#${gapOnly})`}
              />
            </mask>
            <radialGradient
              id={gapShade}
              cx="0.5"
              cy={WASH_BASE}
              r="0.8"
              fx="0.5"
              fy={WASH_BASE}
            >
              <stop offset="0" stopColor={TREE_DARK} stopOpacity="0.95" />
              <stop offset="0.4" stopColor={TREE_DARK} stopOpacity="0.85" />
              <stop offset="0.53" stopColor={TREE_DARK} stopOpacity="0.45" />
              <stop offset="0.62" stopColor={TREE_DARK} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* treeMask is defined in the uplight layer below; both draw together. */}
          <g mask={`url(#${treeMask})`}>
            <g mask={`url(#${gapMask})`}>
              {washes.map(({ x, cy, rx, ry }) => (
                <ellipse
                  key={`g${x}`}
                  cx={x}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  fill={`url(#${gapShade})`}
                />
              ))}
            </g>
          </g>
        </svg>
      )}
      {trees.length > 0 && (
        /*
         * Uplit trees, colour-dodged into the art: a light from below catches
         * the leaves and bark it reaches, while the gaps between them stay
         * dark, which a flat glow could not do.
         */
        <svg
          {...frame}
          className="absolute inset-0 hidden h-full w-full mix-blend-color-dodge dark:block"
        >
          <defs>
            {foliage && (
              <>
                <filter id={treeWhite} colorInterpolationFilters="sRGB">
                  <feColorMatrix
                    type="matrix"
                    values="1 1 0 0 0  1 1 0 0 0  1 1 0 0 0  0 0 0 1 0"
                  />
                </filter>
                <mask
                  id={treeMask}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width={width}
                  height={height}
                >
                  <image
                    href={foliage}
                    width={width}
                    height={height}
                    preserveAspectRatio="none"
                    filter={`url(#${treeWhite})`}
                  />
                </mask>
              </>
            )}
            {hasArt && (
              <>
                {/*
                 * The art's own ink as a mask: white on the dark strokes (bark,
                 * branches, dense leaves), black on paper and on the lighter
                 * blue wash the art lays in the gaps between branches. Red
                 * alone separates them: a stroke's red is about 0.08, a gap's
                 * about 0.27, paper's about 0.95. mask = 1.6 - 6 * red, so a
                 * stroke reads 1 and a gap 0; lit gaps would dodge pale blue.
                 */}
                <filter id={inkOnly} colorInterpolationFilters="sRGB">
                  <feColorMatrix
                    type="matrix"
                    values="-6 0 0 0 1.6  -6 0 0 0 1.6  -6 0 0 0 1.6  0 0 0 1 0"
                  />
                </filter>
                <mask
                  id={inkMask}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width={width}
                  height={height}
                >
                  <use
                    href={`#${artId}`}
                    filter={`url(#${inkOnly})`}
                  />
                </mask>
              </>
            )}
            <Glow id={up} color={UPLIGHT_GLOW} />
            {/*
             * An uplight's wash: its focus sits on the light, at the trunk base,
             * so the glow is brightest at the source and falls off upward and
             * outward into the canopy. It fades to nothing (0.62 of the radius,
             * 0.5 of the box across) before any edge of its shape, so no edge
             * shows, and the shape reaches a little below the base so the
             * source is not cut off.
             */}
            <radialGradient
              id={upWash}
              cx="0.5"
              cy={WASH_BASE}
              r="0.8"
              fx="0.5"
              fy={WASH_BASE}
            >
              <stop offset="0" stopColor={UPLIGHT_WASH} stopOpacity="1" />
              <stop offset="0.2" stopColor={UPLIGHT_WASH} stopOpacity="0.8" />
              <stop offset="0.4" stopColor={UPLIGHT_WASH} stopOpacity="0.48" />
              <stop offset="0.53" stopColor={UPLIGHT_WASH} stopOpacity="0.18" />
              <stop offset="0.62" stopColor={UPLIGHT_WASH} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/*
           * Uplit trees. A light on the ground at the trunk base shines up the
           * trunk into the canopy's underside. The wash is centred on the trunk
           * and anchored at the base, so it is brightest at the source and falls
           * off with height; the top of the crown stays dark.
           */}
          {/*
           * The wash lands only on the tree: masked by the foliage image (its
           * red core and green edges, trunks and branches, both made white),
           * drawn in this same viewBox so it registers with the art. The house
           * walls around the tree take no light. The source at the trunk base
           * sits on the ground, outside the mask.
           *
           * Inside the tree it lands only on the ink (the nested ink mask), as
           * light lands on leaves and bark: the paper gaps between them, which
           * the night filter draws light grey, would colour-dodge to near white
           * and read as holes, so they stay as the night left them.
           */}
          <g mask={foliage ? `url(#${treeMask})` : undefined}>
            <g mask={hasArt ? `url(#${inkMask})` : undefined}>
              {washes.map(({ x, cy, rx, ry }) => (
                <ellipse
                  key={`w${x}`}
                  cx={x}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  fill={`url(#${upWash})`}
                />
              ))}
            </g>
          </g>
          {trees.map(({ x, base, spread }) => (
            <g key={`s${x}`}>
              <ellipse
                cx={x}
                cy={base}
                rx={Math.max(5, spread * 0.12)}
                ry={2.4}
                fill={`url(#${up})`}
              />
              <ellipse
                cx={x}
                cy={base - 0.5}
                rx={1.8}
                ry={0.9}
                fill={UPLIGHT_CORE}
              />
            </g>
          ))}
        </svg>
      )}
      <svg
        {...frame}
        className="absolute inset-0 hidden h-full w-full dark:block"
      >
        <defs>
          {ownArt && (
            <image
              id={artId}
              href={ownArt}
              width={width}
              height={height}
              preserveAspectRatio="none"
            />
          )}
          <Glow id={lamp} color={LAMP_GLOW} />
          <Glow id={win} color={WINDOW_GLOW} />
          <radialGradient id={paneLight} cx="0.5" cy="0.55" r="0.75">
            <stop offset="0" stopColor={WINDOW_LIGHT} />
            <stop offset="0.45" stopColor={WINDOW_LIGHT} stopOpacity="0.92" />
            <stop offset="1" stopColor={WINDOW_LIGHT_EDGE} stopOpacity="0.7" />
          </radialGradient>
          {hasArt && allWindows.length > 0 && (
            <>
              {/*
               * Glass, from the art's red channel: the panes are drawn in deep
               * blue (red about 0.05 to 0.15), the frames and mullions as light
               * lines (red 0.6 and up). mask = 2.75 - 5 * red: glass and the
               * mid tones on it read 1, frames 0, with a short ramp between so
               * the frame edges stay soft.
               */}
              <filter id={glassOnly} colorInterpolationFilters="sRGB">
                <feColorMatrix
                  type="matrix"
                  values="-5 0 0 0 2.75  -5 0 0 0 2.75  -5 0 0 0 2.75  0 0 0 1 0"
                />
              </filter>
              <mask
                id={glassMask}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={width}
                height={height}
              >
                <use
                  href={`#${artId}`}
                  filter={`url(#${glassOnly})`}
                />
              </mask>
            </>
          )}
          <Glow id={head} color={HEAD_GLOW} />
          <Glow id={tail} color={TAIL_GLOW} />
          {/* A beam, brightest where it leaves the car: one gradient per direction. */}
          <Beam id={`${beam}-down`} down />
          <Beam id={`${beam}-up`} down={false} />
          {/* Soft edges that scale with each beam, so a far car's beam is as soft as a near one's. */}
          <filter
            id={`${beam}-soft`}
            x="-0.4"
            y="-0.4"
            width="1.8"
            height="1.8"
            primitiveUnits="objectBoundingBox"
          >
            <feGaussianBlur stdDeviation="0.12 0.08" />
          </filter>
        </defs>

        {/* Windows: a soft spill on the wall, then the lit pane on its glass. */}
        <g opacity="0.4">
          {allWindows.map(([x, y, w, h]) => (
            <ellipse
              key={`g${x},${y}`}
              cx={x + w / 2}
              cy={y + h / 2}
              rx={w * 0.95 + 2}
              ry={h * 0.95 + 2}
              fill={`url(#${win})`}
            />
          ))}
        </g>
        {/*
         * Hilltop panes: a flat warm fill on the glass only, so the frames
         * drawn in the art show through. At their size this reads as distant
         * points of light.
         */}
        <g
          fill={WINDOW_PANE}
          opacity="0.82"
          mask={hasArt ? `url(#${glassMask})` : undefined}
        >
          {hilltopWindows.map(([x, y, w, h]) => (
            <rect key={`p${x},${y}`} x={x} y={y} width={w} height={h} />
          ))}
        </g>
        {/*
         * Town panes: the room light at partial strength, brightest across the
         * middle and falling off to the frame. The overlay layer above adds the
         * rest.
         */}
        <g
          opacity={WINDOW_FILL_OPACITY}
          fill={`url(#${paneLight})`}
          mask={hasArt ? `url(#${glassMask})` : undefined}
        >
          {/*
           * The overlay layer below reuses these rects with <use>. The fill
           * is inherited, and an objectBoundingBox gradient is laid on each
           * rect's own box, so the pane light is the same as set per rect.
           */}
          <g id={panes}>
            {windows.map(([x, y, w, h]) => (
              <rect key={`p${x},${y}`} x={x} y={y} width={w} height={h} />
            ))}
          </g>
        </g>
        {/*
         * Street lamps. The head sits on top of its pole; the pool is centred on
         * the pole's base, the ground directly under the head, and flattened for
         * the elevated view. Both scale with the pole's drawn height, so a nearer
         * (taller) lamp throws a bigger pool.
         */}
        {lamps.map(({ x, top, base }) => {
          const tall = base - top;
          return (
            <g key={`l${x}`}>
              <ellipse
                cx={x}
                cy={base}
                rx={tall * 0.3}
                ry={tall * 0.075}
                fill={`url(#${lamp})`}
                opacity="0.55"
              />
              <circle
                cx={x}
                cy={top - 1}
                r={tall * 0.16}
                fill={`url(#${lamp})`}
                opacity="0.9"
              />
              <circle cx={x} cy={top - 1} r={1.5} fill={LAMP_CORE} />
            </g>
          );
        })}

        {/*
         * Cars. Lamps go on the end the art shows. A car facing the viewer shows
         * its headlights, and their beam lands on the road in front of it, which
         * is nearer the viewer: below it on screen. A car seen from behind shows
         * red tail lights, which tint the road just behind it (below it), and its
         * headlights, hidden by the body, light the road ahead: farther away,
         * so above it on screen.
         */}
        {cars.map((car) => (
          <CarLights
            key={`c${car.x},${car.y}`}
            car={car}
            head={head}
            tail={tail}
            beam={beam}
          />
        ))}
      </svg>
      {windows.length > 0 && (
        /*
         * Overlay light on the town's panes. Overlay keeps the art's glass
         * detail and frames (it scales what is there rather than covering it),
         * and over the warm fill beneath it lifts the glass to a lit room. On
         * its own it would darken the dark glass, so it only finishes the
         * fill. Its own SVG, so the blend reaches the art box (opaque in dark
         * mode); same frame as the other layers, so it stays registered.
         */
        <svg
          {...frame}
          className="absolute inset-0 hidden h-full w-full mix-blend-overlay dark:block"
        >
          <g
            fill={WINDOW_OVERLAY}
            opacity={WINDOW_OVERLAY_OPACITY}
            mask={hasArt ? `url(#${glassMask})` : undefined}
          >
            <use href={`#${panes}`} />
          </g>
        </svg>
      )}
    </>
  );
}

function Beam({ id, down }: { id: string; down: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1={down ? 0 : 1} x2="0" y2={down ? 1 : 0}>
      <stop offset="0" stopColor={BEAM_NEAR} stopOpacity="0.55" />
      <stop offset="0.35" stopColor={BEAM_NEAR} stopOpacity="0.26" />
      <stop offset="0.7" stopColor={BEAM_FAR} stopOpacity="0.08" />
      <stop offset="1" stopColor={BEAM_FAR} stopOpacity="0" />
    </linearGradient>
  );
}

function CarLights({
  car,
  head,
  tail,
  beam,
}: {
  car: NightCar;
  head: string;
  tail: string;
  beam: string;
}) {
  const { facing, x, y, w, h, lamps } = car;
  const cx = x + w / 2;
  if (facing === "toward") {
    /*
     * Beam direction, read like a shadow: the front faces the viewer, so the
     * road ahead of the car is nearer the viewer, which is lower on screen.
     * The beam leaves the lamp line and runs DOWN (+y), widening as it nears
     * the viewer. At the art's bottom edge most of it is cropped, as it would
     * be by the frame.
     */
    const top = Math.min(lamps[0][1], lamps[1][1]);
    const reach = h * 0.6;
    const l0 = Math.min(lamps[0][0], lamps[1][0]) - w * 0.06;
    const r0 = Math.max(lamps[0][0], lamps[1][0]) + w * 0.06;
    return (
      <g>
        <path
          d={`M${l0} ${top} L${r0} ${top} L${cx + w * 0.68} ${top + reach} L${cx - w * 0.68} ${top + reach} Z`}
          fill={`url(#${beam}-down)`}
          filter={`url(#${beam}-soft)`}
          opacity="0.7"
        />
        <ellipse
          cx={cx}
          cy={y + h + h * 0.05}
          rx={w * 0.7}
          ry={h * 0.16}
          fill={`url(#${head})`}
          opacity="0.35"
        />
        {lamps.map(([lx, ly]) => (
          <g key={lx}>
            <circle
              cx={lx}
              cy={ly}
              r={w * 0.2}
              fill={`url(#${head})`}
              opacity="0.85"
            />
            <ellipse
              cx={lx}
              cy={ly}
              rx={w * 0.065}
              ry={w * 0.04}
              fill={HEAD_CORE}
            />
          </g>
        ))}
      </g>
    );
  }
  /*
   * Beam direction: the rear faces the viewer and the headlights are hidden
   * behind the body, so they light the road ahead of the car, which is
   * farther from the viewer: higher on screen. The beam starts at the car's
   * far (top) edge, beyond the tail lights at its near end, and runs UP (-y),
   * fainter than an oncoming car's and only a little wider than the car, as
   * perspective narrows the spread.
   */
  const reach = h * 1.1;
  return (
    <g>
      <path
        d={`M${x + w * 0.12} ${y + h * 0.08} L${x + w * 0.88} ${y + h * 0.08} L${cx + w * 0.5} ${y - reach} L${cx - w * 0.5} ${y - reach} Z`}
        fill={`url(#${beam}-up)`}
        filter={`url(#${beam}-soft)`}
        opacity="0.52"
      />
      <ellipse
        cx={cx}
        cy={y - h * 0.12}
        rx={w * 0.42}
        ry={h * 0.2}
        fill={`url(#${head})`}
        opacity="0.3"
      />
      <ellipse
        cx={cx}
        cy={y + h + h * 0.08}
        rx={w * 0.5}
        ry={h * 0.12}
        fill={`url(#${tail})`}
        opacity="0.3"
      />
      {lamps.map(([lx, ly]) => (
        <g key={lx}>
          <circle
            cx={lx}
            cy={ly}
            r={w * 0.24}
            fill={`url(#${tail})`}
            opacity="0.8"
          />
          <ellipse
            cx={lx}
            cy={ly}
            rx={w * 0.075}
            ry={w * 0.05}
            fill={TAIL_CORE}
          />
        </g>
      ))}
    </g>
  );
}
