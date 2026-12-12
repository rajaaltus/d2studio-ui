# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development**: `pnpm dev` — Next.js on port 4500
- **Build application**: `pnpm build` — production build
- **Lint code**: `pnpm lint` — `eslint .`
- **Start production**: `pnpm start`
- **Rebuild the registry**: `pnpm registry:build` — clean + generate + `shadcn build`,
  then writes each inlined picture to `public/r/images/` for the "Copy prompt" menu
  (`lib/block-prompt.ts`)
- **Validate the registry**: `pnpm registry:validate` — `shadcn validate`
- **Pull shadcn primitives**: `pnpm shadcn:sync` — see "shadcn primitives" below
- **Capture component card art**: `pnpm ui:previews` — needs `pnpm dev` running
- **Capture light card art for /blocks**: `pnpm blocks:light` — shoots a light
  shot for every shelved block that has none, moves the old art to `imageDark`
  (`--frame` centres a lone card, `--scale=2` for art shot at 2x); needs `pnpm dev`

There is no test suite and no test runner configured.

There is no backend. The site is static files end to end: the catalogue, the
registry and the pro mirror are all committed TypeScript and JSON. The only
route handler is `app/api/component-code/[name]` (rate-limited file read).

**Not a Convex project.** The repo was scaffolded from a Convex + Clerk starter
and traces of it survive: the six Convex skills under `skills/` and
`.claude/skills/` are vestigial, and `vercel.json`'s CSP still allow-lists
`*.convex.cloud`. There is no `convex/` directory and nothing here talks to a
database. (The starter's `README.md` and `AGENTS.md` were deleted for this
reason — `AGENTS.md` told agents to read a `convex/_generated/` file that does
not exist.)

### The registry

`lib/blocks.ts` is the source of truth for everything this site publishes.
`pnpm registry:build` reads it, walks `registry/default/**` for each item's
files, rewrites `registry.json`, and runs `shadcn build` to emit
`public/r/<name>.json` — what `npx shadcn add` actually fetches.

**Adding a block:**

1. Drop the source at `registry/default/ui/<name>.tsx` (a primitive) or
   `registry/default/components/<name>.tsx` (a section). Multi-file blocks put
   their parts in a `<name>/` beside the entry and import them relatively — the
   build walks that directory, so nothing is listed by hand. A `<name>.css`
   beside the entry ships with it too.
2. Add an entry to `BLOCK_LIBRARY` in `lib/blocks.ts`: `name`, `title`,
   `description` (card copy and registry description at once), `categories`,
   `dependencies` in `pkg@range` form, and `registryDependencies` if it installs
   other items alongside itself. `css`/`cssVars` inject global styles into the
   consumer's stylesheet.
3. Give it `shelf: "blocks"` (or `"components"` for a primitive) plus `image`, `status`, `author` and `version` if it
   should be drawn on `/blocks`. Without a shelf it is installable but unlisted —
   which is right for a ui primitive or a part another block pulls in. A
   `featured` rank puts it on the home page showcase (nothing carries one today).
4. Run `pnpm registry:build` and commit `registry.json` and `public/r/`.

The route, the card, the category filter, the sitemap entry and the install
command all fall out of that entry. Nothing else to touch.

Two constraints the build imposes:

- **`lib/blocks.ts` and `lib/spinner-patterns.ts` must stay pure data.**
  `scripts/build-registry.mjs` compiles just those two files with a bare `tsc`
  outside any tsconfig and imports the output from node. Types and literals only —
  a value import breaks the build. (`lib/blocks.ts` has no imports at all;
  `spinner-patterns.ts` has one `import type`.)
- The build prints **orphans**: sources on disk that no item ships. That is a
  warning, not an error — a block can sit staged before it is published.

### shadcn primitives

`@d2` ships every shadcn/ui primitive (new-york-v4) under its own name, so
`npx shadcn add @d2/card` works and D2's designed use cases have a base to
build on. `scripts/sync-shadcn.mjs` fetches them from
`ui.shadcn.com/r/styles/new-york-v4` into `registry/default/ui/` (and
`registry/default/hooks/` for `use-mobile`), plus each one's upstream demo into
`registry/default/examples/<name>-demo.tsx`, rewriting a few things on the way:
`import { cn } from "cn"` becomes `@/lib/utils`, and sibling imports become
`@/registry/default/ui/<x>` — the CLI rewrites any `@/registry/<style>/ui`
import to the consumer's ui alias on install. Tabler icons in demos become
lucide.

- Without arguments it writes only items not on disk yet, so D2's edits to a
  primitive survive a re-sync. Name items to overwrite just those; `--force`
  overwrites all. It prints a `lib/blocks.ts` entry to paste for each new item.
- `resizable` is held on react-resizable-panels v3: upstream moved to v4, and
  the site's preview frame (`components/preview/preview-wrapper.tsx`) still uses
  the v3 imperative API. The sync skips it unless named.
- A primitive's `registryDependencies` name siblings by full
  `https://ui.d2studio.dev/r/<x>.json` URL, so `@d2/sidebar` installs D2's
  button, not shadcn's. The older blocks still name bare `button` etc., which
  resolve to shadcn's.
- Primitives carry `shelf: "components"` and are documented under
  `/components`, a docs layout rather than a gallery (see "The components docs"
  below). Their preview is the demo, not the bare primitive:
  `/preview/<name>?type=example` imports `registry/default/examples/<name>-demo`. `examples/` is site-only —
  the build never publishes it. Eight demos have no upstream counterpart and are
  D2's own (sidebar, resizable, direction and the chat set).
- Card art comes in both themes, shot by `scripts/capture-ui-previews.mjs` off
  the local preview route (overlays are opened before the shot):
  `public/ui/<name>-light.jpg` is `image`, `public/ui/<name>.jpg` is `imageDark`,
  and the /components index swaps them with the site theme.
- Upstream's newer primitives use utilities from `shadcn/tailwind.css`
  (`shimmer`, `scroll-fade-*`, `data-open:` variants), imported in
  `app/globals.css`. Previews are wrapped in `TooltipProvider`, as a
  consumer's layout would be.
- A designed use case (e.g. an e-commerce card) is its own item on `/blocks`
  that depends on the primitive by URL.

Spinner items are generated from `lib/spinner-patterns.ts`, one wrapper
component per preset written into `registry/default/components/spinner-*.tsx`,
but only for the names listed in `PUBLISHED_SPINNERS` in `lib/blocks.ts` —
several presets are sold on pro, so publishing one here is a decision rather
than a side effect of drawing it in the playground. Wrappers for presets no
longer listed are deleted on each build; do not hand-edit `spinner-*.tsx`.

### Pro catalogue commands

The pro blocks, components, illustrations and templates sold on
`pro.d2studio.dev` are showcased here from a generated mirror. Both scripts are
dev-time only — their committed output is what ships.

- **Sync the catalogue**: `pnpm pro:sync` — reads `../pro-d2/lib/blocks.ts` and
  `lib/spinner-patterns.ts` and rewrites `lib/pro-catalog.ts` and
  `lib/pro-spinners.ts`. Items the pro source declares but the live site does not
  serve yet are skipped and named; `--offline` mirrors the source as written.
  Point elsewhere with `PRO_D2_DIR=/path/to/pro-d2`.
- **Capture card art**: `pnpm pro:previews` — screenshots each item off
  `pro.d2studio.dev/preview/<name>` into `public/pro/<name>.jpg`. Only missing
  ones by default; `--force` re-shoots, and named items re-shoot just those.
  Drives the installed Chrome through `playwright-core`, so no browser download.
  Shoots both themes (`<name>.jpg` dark, `<name>-light.jpg` light; `--light`
  for light only) and rewrites `lib/pro-light-art.ts`, the list `lib/catalog.ts`
  uses to give a pro card its light art.

Run them in that order after the pro repo ships new items. A pro card links out
to `pro.d2studio.dev` in a new tab with UTM parameters, built in `lib/pro.ts`
(`proHref`, `proShelfHref`, `PRO_LINK_PROPS` — `noreferrer` is deliberately
omitted so pro sees the referral).

## Architecture Overview

A **Next.js 16 + React 19** static site.

### Tech Stack
- **Frontend**: Next.js App Router, React 19, TypeScript, Tailwind CSS v4
- **UI Components**: shadcn/ui (New York style, neutral base, CSS variables)
- **Animation**: `motion`, `gsap`/`@gsap/react`, `three`, `cobe`
- **Package Manager**: pnpm

### The three seams worth knowing

**0. `/components` is docs, `/blocks` is a gallery — in one frame.**
`app/components/layout.tsx` draws a persistent rail (`components/docs/components-nav.tsx`:
filter with a `/` shortcut, the primitives in the groups from
`lib/components-docs.ts`, pro links folded at the bottom) beside a page per
primitive (`app/components/[name]/page.tsx`: preview/code, CLI or manual
install, usage, and the D2 blocks built on it). The frame deliberately matches
the `/blocks` browser — same bordered `max-w-7xl` column, same 256px rail under
the header — so switching shelves shifts nothing. The rail opens straight on
the filter; `/blocks` keeps its Types block (`components/blocks/shelf-types.tsx`). Group membership is a primitive's first category; a block appears
under a primitive's "Use cases" by listing its d2 URL in `registryDependencies`.
Code is highlighted on the server (`lib/highlight.ts`); `/docs` and
`/components` share `components/docs/` (prose, install command, nav).

**1. `lib/catalog.ts` — where free and pro flatten into one shape.**
`BlockDef` (free, this repo's own registry) and `ProItem` (a line in the
generated pro mirror) share almost no fields, so both are mapped to one
`CatalogItem` here rather than teaching every card and filter about both.
`components/blocks/blocks-browser.tsx` is the `/blocks` browser. Where a name
exists in both catalogues (`bento-04`, `bento-05`, `notification-bento`) the
free row wins — resolved at render time by `proItemsFor(group, source, owned)`,
not baked into the mirror, so adding or removing a free block settles it without
a re-sync.

**2. `/preview/[slug]` — the bare component the detail iframe loads.**
A client route that `dynamic()`-imports `@/registry/default/{ui,components}/<slug>`
picking the folder from a `?type=` query param, falling back to the first
capitalised function export when a module has no default. `?theme=` forces
light/dark. It wraps everything in `.luminous-spinners`, which is the scope
class the spinner `.cell` / `.spinner-grid` rules in `app/globals.css` live
under — spinner CSS will not apply outside it.

**3. `/blocks/[name]` and `/components/[name]` read `public/r/<name>.json`, not the working tree.**
`/blocks/[name]` renders `components/blocks/item-page.tsx`; the components page
also reads the built item for its Manual install tab.
The Code tab shows the *built* item, so it is stale until `pnpm registry:build`
runs, and the item's `type` there is what decides whether the preview loads from
`ui/` or `components/`. `generateStaticParams` from `SHELVED` with
`dynamicParams = false`, so an unshelved item has no detail page.

### Project Structure
- `app/` — App Router pages. `/blocks` is the gallery browser and
  `/blocks/[name]` its detail page; `/components` is the primitives' docs; `/preview/[slug]` is the bare
  component the detail iframe loads. `/illustration`, `/templates` and
  `/spinners` are pro-mirror shelves.
- `app/` also holds scratch prototype routes (`bento-2`…`bento-5`, `cosmo`,
  `notification`, `demo`, `test`, `inspector`, `*-preview`) used while designing
  a block. They are not published surfaces; the shipped source is whatever lives
  under `registry/default/`.
- `registry/default/{ui,components,hooks}/` — the published sources;
  `registry/default/examples/` — the primitives' demos, site-only.
- `components/` — the site's own chrome, not published. `components/ui/` is
  local shadcn; a registry item's copy lives under `registry/default/`.
- `lib/blocks.ts` — the free catalogue. `lib/pro-catalog.ts` and
  `lib/pro-spinners.ts` — generated mirrors of the pro library, committed.
- `lib/catalog.ts` — the seam both halves flatten through.
- `public/r/` — the built registry, served with CORS (see `vercel.json`).
- `public/blocks/`, `public/pro/` — card art.

### Key Files
- `app/layout.tsx` — root layout, theme provider, dock, command palette
- `app/globals.css` — Tailwind v4 `@theme`, the `dark` custom variant, and the
  `.luminous-spinners` scoped spinner stylesheet (~1000 lines)
- `scripts/build-registry.mjs` — the one script that writes `registry.json`
- `components.json` — shadcn/ui config; also registers the `@d2`, `@magicui`
  and `@dotmatrix` remote registries for `npx shadcn add @d2/<name>`
- `vercel.json` — build command (`pnpm registry:build && pnpm build`), the
  permissive CORS + cache headers on `/r/*`, and the site CSP

## Development Notes

- Uses pnpm as package manager (see `pnpm-lock.yaml`)
- Tailwind CSS v4 configured through `app/globals.css`, no tailwind.config file
- Deploys on Vercel; the registry is rebuilt as part of the deploy
- The repo root is littered with design-iteration PNGs and one-off planning
  markdown (`PRODUCTION_LAUNCH_PLAN.md`, `REGISTRY_SETUP_PLAN.md`, `ref.md`) —
  scratch, not documentation

## Physical motion: check it against the real world

Shadows, reflections and light in a block are read as physics, and a wrong
one is caught by eye and costs trust. In October 2026 the Container Hero's
floor shadow (and pro's `freight-01` and `portfolio-01`, which share the rig)
slid opposite to the swinging crate, because of one flipped sign. It shipped
and was called out publicly.

- A shadow under a fixed light moves **with** its object. Moving the light
  only changes the shadow's offset and how far it travels, never its
  direction. Opposite motion is only right when the light moves and the
  object does not.
- A reflection in a floor also moves with its object.
- Before shipping anything that ties a shadow, reflection or light to a moving
  part, measure it: track both centres over a few seconds in the preview and
  check they correlate positively (about +1). A negative correlation is a bug.
- When the geometry is a rotation about a pivot, write the sign out in a
  comment (a clockwise `rotate(θ)` about a pivot above swings the bottom left,
  by `-sin(θ) * arm`), so the next reader can check it at a glance.
