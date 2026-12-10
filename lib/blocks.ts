// The free catalogue: every item this site publishes to its own registry.
//
// This file is the source of truth. The build script reads it, walks
// registry/default for each item's files and rewrites registry.json from
// scratch, so a block is added by dropping its source in and writing an entry
// here. Nothing else.
//
// Keep it pure data with no imports: a node script imports it from outside a
// tsconfig, so anything beyond types and literals will not compile there.

export type BlockDef = {
  /** Registry item name. [a-z0-9-] only: it is the install URL and the route. */
  name: string;
  title: string;
  /** Card copy and the registry description at once, so the two cannot disagree. */
  description: string;
  /** Slugs the category filter matches, and what shadcn writes into the item. */
  categories: string[];
  /** npm packages, in shadcn's "pkg@range" form. */
  dependencies?: string[];
  /** Other registry items this one installs alongside itself. */
  registryDependencies?: string[];
  /** Primitives whose "Use cases" list this item without installing them, for
   *  a block that is that kind of thing but not built on it. Site only. */
  useCaseOf?: string[];
  /** Global CSS the item needs; shadcn merges it into the consumer's stylesheet. */
  css?: Record<string, unknown>;
  cssVars?: Record<string, unknown>;
  /** Printed by the shadcn CLI after install: setup the item needs beyond its files. */
  docs?: string;
  /**
   * Which browse shelf draws it: /blocks for page sections, /components for the
   * primitives. An item with no shelf is installable but never listed — a hook,
   * or a part some other block pulls in.
   */
  shelf?: "blocks" | "components";
  /** Card art under public/. Only read for shelved items. */
  image?: string;
  /**
   * Card art for the dark theme. When set, `image` is the light theme's shot
   * and the card swaps between them; when unset, `image` shows in both.
   */
  imageDark?: string;
  status?: "available" | "coming_soon";
  /** Rank on the home page showcase. Unset means it is not featured. */
  featured?: number;
  author?: string;
  version?: string;
  /** Floor for the /blocks/<name> preview frame in px; it still grows to fit. Defaults to 600. */
  previewHeight?: number;
  /**
   * ISO date it was published. Dated items lead their shelf, newest first;
   * undated ones follow in file order. Give every new item one.
   */
  added?: string;
};

// Order is what /blocks draws. Shelved items lead, in the order they were
// published; everything under them is registry-only and never listed.
export const BLOCK_LIBRARY: BlockDef[] = [
  {
    name: "footer-01",
    title: "Sakura Footer",
    description: "A site footer over an ink landscape: a mountain town in blue line art, anchored to the bottom, its sky fading into the page, with sakura petals drifting across it. The petals are raw WebGL2, one instanced quad and a fragment shader with no textures, so the block adds no 3D library to every page it sits on. Every petal relaxes toward one shared wind, a slow swell that travels left to right, so a gust moves them together; they enter from the top between the left corner and the middle or from the upper left edge, and leave through the bottom and the right. The canvas is not built until the footer comes within a screen's height of view, ignores the pointer, caps its pixel ratio at 1.5, stops when the footer is off screen or the tab is hidden, draws one still frame under prefers-reduced-motion, and releases its context on unmount. The content's bottom padding is a share of the art's own height, so the text always sits over the sky and never over the forest. In dark mode the art becomes a night scene: the drawing is inverted into light ink on night paper and dimmed, an SVG filter keeps the foliage, its edges, trunks and branches dark under a small mask so the forest sits in the same night as the town, and static lights are laid over it (lamp heads with a pool at each pole's foot, warm windows in the town and the hillside buildings, big trees lit from a light at the trunk base that catches only the tree, headlights on the van facing you and tail lights on the cars driving away), all registered to the art with the same cover math at every width. Light mode is untouched. The art travels with the block as an inlined 1920 wide WebP, so `npx shadcn add` copies the artwork as well as the code; pass `art` to serve your own (without `night` data it is only inverted and dimmed in dark mode). Brand, tagline, copyright and link sections are props, and the only dependency is lucide-react. The night masks share one copy of the art by reference rather than inlining it once per mask.",
    categories: ["footer", "blocks"],
    dependencies: ["lucide-react"],
    shelf: "blocks",
    image: "/blocks/footer-01-light-8434e83f.webp",
    imageDark: "/blocks/footer-01-dark-1e825e3c.webp",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-12-08",
    previewHeight: 640,
  },
  {
    name: "flow-01",
    title: "Agent Workflow",
    description: "A three-step agent workflow, caught mid-run: one step done, one spinning, one still pending. Each row dims as a whole rather than muting its label, icon and badge separately: a pending step is one thing that has not happened yet, not three greyed pieces. Every surface is a theme token, the spinner drops out under prefers-reduced-motion, and the only dependency is lucide-react.",
    categories: ["illustration", "blocks"],
    dependencies: ["lucide-react"],
    shelf: "blocks",
    image: "/blocks/flow-01-3eacd2eb.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
    previewHeight: 420,
  },
  {
    name: "visualization-01",
    title: "Usage Split",
    description: "Token usage split three ways across one shared track. The segments sit in a single rail rather than three of their own, because the point of the picture is that they add up to a budget. The largest share carries a blue to sky gradient, held in hex rather than tokens because it is the one lit thing in the picture and a token that reskins with the page would take the highlight with it; the other two are the host's own token at two depths, so the chart stays legible in whatever palette the host is running and a second hue never reads as a second measurement. One component and one stylesheet, no dependencies and no client hooks.",
    categories: ["illustration", "blocks"],
    dependencies: [],
    shelf: "blocks",
    image: "/blocks/visualization-01-5f56f1ef.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
    previewHeight: 420,
  },
  {
    name: "document-01",
    title: "File Upload",
    description: "A single upload row mid-flight: a PDF badge, the filename, a thin progress rail and the byte count under it. The bar is a plain width rather than an animated one: an illustration is a still of a moment, and a bar that replayed to 24% every time the card scrolled into view would be telling a story it does not have. The rail carries real progressbar semantics so a screen reader gets the number. Theme tokens throughout.",
    categories: ["illustration", "blocks"],
    dependencies: ["lucide-react"],
    shelf: "blocks",
    image: "/blocks/document-01-43b46c30.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
    previewHeight: 420,
  },
  {
    name: "logo-marquee",
    title: "Logo Marquee",
    description: "A logo rail that never stops, and one the main thread never touches. The travel is a Web Animations API transform rather than a per-frame write from JavaScript, so the browser owns the interpolation on the compositor and a busy page cannot make the rail stutter, which matters most on a landing page, where the frame the visitor is scrolling is the busiest one there is. The children are rendered twice, each copy carrying the gap as trailing padding, so the track is exactly two copies wide and a translate of half of it lands the second copy where the first one started: the seam is the reset, and it is invisible because the two halves are identical there. Hovering slows it rather than stopping it, through playbackRate rather than a new duration, so the pace changes from wherever the rail currently is instead of jumping to wherever new timing says it should have been; it is off on touch, where a tap would fire the enter and never the leave. The rail pauses itself while it is off screen and retimes without moving when a web font settles its width. Both edges are cut back into the page by gradients of the page's own background, so logos arrive and leave instead of being clipped, and the marks paint in currentColor through muted-foreground so they follow the host's theme rather than being inverted into it. Stops under prefers-reduced-motion.",
    categories: ["logos", "blocks"],
    dependencies: [],
    registryDependencies: ["https://ui.d2studio.dev/r/brand-showcase.json"],
    shelf: "blocks",
    image: "/blocks/logo-marquee-3d75f880.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
    previewHeight: 420,
  },
  {
    name: "button-beam",
    title: "Beam Button",
    description: "A glass pill with a beam travelling along its lower edge. The chip under it is deliberately quiet, one tinted plate and a hairline border with the ink coming up to full under the cursor, because a louder face would compete with the light rather than carry it. The plate, the border and the top sheen are tokens, and the beam is told to follow the host theme with them, so the pill reads on a white page and on a black one without a second set of colours. Four palettes, the shadcn size scale with the padding opened a step for the round corners, and the beam takes a switch so the still version is the same chip with the light off. Renders an anchor when handed an href, a button otherwise.",
    categories: ["button", "blocks"],
    dependencies: ["border-beam", "lucide-react"],
    useCaseOf: ["button"],
    shelf: "blocks",
    image: "/blocks/button-beam-1efd186a.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
    previewHeight: 420,
  },
  {
    name: "diagram-grid",
    title: "Diagram Grid",
    description: "A bento scaffold rather than a finished bento: nine slots in the scattered arrangement an integration diagram wants, with one emphasised centre, and a `slots` prop keyed 1 to 9 for what goes in them. Anything left out draws itself as a dashed placeholder over a dots or hatch texture, so the layout is legible before there is any content, which is the point of shipping the frame apart from what fills it. A filled slot is a card and an empty one is the outline of where a card will go, so only the empty state is dashed and translucent. The grid flows dense, so a slot spanning two columns does not leave the hole before it empty, since the scatter is the layout rather than a side effect of it. Both textures are painted in `--border` rather than a fixed grey, so they track the same token as the dashed edge around them and invert with the host instead of smearing light grey across a dark card. The grid itself is headless, with no section, no heading and no background, so it drops straight into a hero. No dependencies and no client hooks.",
    categories: ["bento", "blocks"],
    dependencies: [],
    shelf: "blocks",
    image: "/pro/diagram-grid.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "cta-04",
    title: "Panel CTA",
    description: "One inverted panel, centred copy and two actions, the plain one. Two blurred lobes bleed in from opposite corners and are clipped by the panel, so what shows is the falloff rather than a circle with an edge. Built entirely on theme tokens with no dark: twin, and no dependencies at all.",
    categories: ["landing"],
    dependencies: [],
    shelf: "blocks",
    image: "/pro/cta-04.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "logo-cascade",
    title: "Cascade Wall",
    description: "brand-showcase's rolling wall with the blur put back. The frame never moves and only the marks do: each cell is a window over a column holding every mark that cell will ever show, and a page change translates that column by exactly one cell height, which is transitions.dev's text-states-swap geometry, old mark leaving upward and new mark arriving from below, written as one transform on one element. The difference is where the blur sits. On the sharp version there is none, because two marks physically travelling do not need bridging the way a crossfade does; here it is per mark rather than per page, so the arriving mark sharpens as it lands and the leaving one dissolves as it goes, and two wordmarks passing through one window read as a single thing changing rather than as two objects. It costs no state and no keyframe: every mark already knows whether it is the active one, so the blur is a plain A-to-B transition riding the same curve and the same per-cell delay as the roll, interruptible, with nothing to keep in sync with the transform. The stagger is what makes it read as a wall repainting rather than a slide changing: 45ms per cell, so the change crosses the row as a wave, since six cells turning at once is a cut. Every mark is exactly one cell tall by grid row sizing rather than a measured pixel offset, so nothing has to be recomputed on resize. Pages are always full, wrapping back to the start rather than leaving a short last row, so any number of logos fills a six-column grid. No rules between the cells: the marks sit on the page's own ground, so the only thing bounding a logo is the space around it, and the window each column rolls through is still there, just no longer drawn. The marks are brand-showcase's, inlined and painted in currentColor, because a logo cloud that waits on a dozen network round trips shows twelve empty cells first. Reduced motion stops the rotation outright, read in JS rather than guarded in CSS, because a stopped transition on a running timer would still change the logo and only make it a hard cut.",
    categories: ["logos", "blocks"],
    dependencies: [],
    registryDependencies: ["https://ui.d2studio.dev/r/brand-showcase.json"],
    shelf: "blocks",
    image: "/pro/logo-cascade.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "logo-rack",
    title: "Logo Rack",
    description: "The logo row with nothing moving in it: marks sitting still in ruled cells, which is the same shape a rack of machines comes in. A rail that travels says there are many of us; a rack that sits says these are the ones we run, so it is the right row under a fold about infrastructure rather than under one about reach. Every rule is the gap showing through a filled parent rather than a border on a cell, so a cell that wraps to a new line cannot double a rule up with its neighbour's and the hairline stays exactly one pixel at any column count. Two columns on a phone, four on a tablet, eight on a desktop, and the label sits over the rack rather than beside it because a rack has a top edge to hang from where a moving track does not. The marks are brand-showcase's, painted in currentColor through muted-foreground, so they follow the host's theme instead of being inverted into it, and a cell lifts to full ink on hover. Lifted out of hero-04 as a copy rather than an import: a section that had to pull in a whole hero to draw eight logos would install the plane, the nav and the copy with it. No dependencies and no client boundary.",
    categories: ["logos", "blocks"],
    dependencies: [],
    registryDependencies: ["https://ui.d2studio.dev/r/brand-showcase.json"],
    shelf: "blocks",
    image: "/pro/logo-rack.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "brand-showcase",
    title: "Brand Showcase",
    description: "A logo wall that rotates instead of scrolling. A marquee asks the eye to track a moving target; this holds a page of six still long enough to read, then crossfades the next one in behind a hair of blur and scale, so every logo gets the same three seconds rather than the same two inches of travel. Every page stays mounted and stacked, which is what lets the incoming one be laid out before it fades and what makes the section as tall as its tallest page rather than a number written into it. Pages are always full, wrapping back to the start rather than leaving a short last row, so any number of logos fills a six-column grid. No rules between the cells: the marks sit on the page's own ground, so the only thing bounding a logo is the space around it. Twelve wordmarks ship inlined and painted in currentColor, because a logo cloud that waits on a dozen network round trips shows twelve empty cells first. Reduced motion stops the rotation outright. No dependencies.",
    categories: ["logos", "blocks"],
    dependencies: [],
    shelf: "blocks",
    image: "/pro/brand-showcase.jpg",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "ai-block",
    title: "AI Block",
    description: "AI prompt template grid with creative prompts, summarizer, story, poetry and study presets.",
    categories: ["blocks", "ai-components"],
    dependencies: ["nucleo-glass", "lucide-react"],
    registryDependencies: ["https://bklit.com/r/bar-chart.json"],
    shelf: "blocks",
    image: "/blocks/ai-block.png",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
  },
  {
    name: "ai-content-creator-card-v2",
    title: "AI Content Creator Card v2",
    description: "Glassmorphic AI content generator card with content type and tone pickers and a prompt field.",
    categories: ["ai-components"],
    dependencies: ["border-beam", "lucide-react"],
    registryDependencies: ["button", "input", "label", "select", "textarea"],
    shelf: "blocks",
    image: "/blocks/ai-content-creator-card-v2-f1dc393a.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "ai-content-creator-card",
    title: "AI Content Creator Card",
    description: "Pro version content creation card",
    categories: ["card", "bento"],
    dependencies: ["border-beam", "lucide-react"],
    registryDependencies: ["button", "dropdown-menu", "input", "label", "select", "textarea"],
    shelf: "blocks",
    image: "/blocks/ai-content-creator-card-c3f15618.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "dashboard-01",
    title: "Dashboard 01",
    description: "Hotel booking dashboard with guest and vacancy stats, booking search and a check-in and check-out table.",
    categories: ["dashboard"],
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button", "card", "dropdown-menu", "input", "table"],
    shelf: "blocks",
    image: "/blocks/dashboard-01.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "bento-01",
    title: "Bento 01",
    description: "Bento grid for an education program platform with admin overview, faculty view and a program form.",
    categories: ["bento"],
    dependencies: ["lucide-react", "recharts"],
    registryDependencies: ["badge", "button", "card", "input", "https://ui.aceternity.com/registry/dotted-glow-background.json"],
    shelf: "blocks",
    image: "/blocks/bento-01.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "ai-v2",
    title: "Siri Prompt Input",
    description: "Tabbed AI prompt input with assistant, blog and pro modes plus file upload.",
    categories: ["ai-components"],
    dependencies: ["border-beam", "lucide-react", "nucleo-glass"],
    registryDependencies: ["button", "dropdown-menu"],
    shelf: "blocks",
    image: "/blocks/ai-v2-5372bd28.png",
    previewHeight: 490,
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "github-repos",
    title: "Top GitHub Repos",
    description: "A responsive grid of GitHub repositories with language, stars and forks — pass your own list or leave the sample rows in.",
    categories: ["github", "blocks"],
    dependencies: ["lucide-react"],
    registryDependencies: ["https://d2studio.dev/r/d2-card.json"],
    shelf: "blocks",
    image: "/blocks/github-repos-2c831599.png",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
  },
  {
    name: "hero-01",
    title: "Hero 01",
    description: "Startup mentorship landing hero with a headline, call to action and mentor avatar group.",
    categories: ["hero"],
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "badge", "avatar"],
    shelf: "blocks",
    image: "/blocks/hero-01.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "hero-container",
    title: "Container Hero",
    description: "A one-screen hero on a plain background: a 20ft shipping container built as a real box in CSS 3D, three quarters on, hangs from a crane hook on four slings over its soft shadow. It swings on its cable with a little wind and takes a shove from a passing pointer; the loop runs only while the hero is on screen, and under reduced motion the crate hangs still. No dependencies; it scales to the stage, so it fits a phone, a short landscape screen or a desktop alike. Theme-aware.",
    categories: ["hero"],
    shelf: "blocks",
    image: "/blocks/hero-container-9dc88677.png",
    status: "available",
    author: "@uxgodwin",
    version: "1.0.0",
    added: "2026-10-28",
  },
  {
    name: "card-ecommerce-01",
    title: "Product Card",
    description: "E-commerce product card on the D2 card primitive: colour swatches that cross-fade the photo, a wishlist heart that swaps with a blur, a derived sale badge and an add-to-bag button whose icon and label swap in place. Reduced-motion aware.",
    categories: ["card", "ecommerce"],
    dependencies: ["lucide-react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/badge.json",
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/card.json",
    ],
    shelf: "blocks",
    image: "/blocks/card-ecommerce-01.png",
    status: "available",
    author: "Admin",
    version: "1.0.0",
  },
  {
    name: "pricing-01",
    title: "Pricing Cards",
    description: "Responsive three-tier pricing cards with feature comparison and popular plan highlighting",
    categories: ["marketing", "pricing"],
    dependencies: ["lucide-react"],
    registryDependencies: [
      "button",
      "badge",
      "https://ui.d2studio.dev/r/d2-card.json",
    ],
  },
  {
    name: "hero-section-01",
    title: "Hero Section 01",
    description: "Premium landing page hero with a serif accent headline, badge and mentor avatar group.",
    categories: ["landing"],
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "badge", "avatar"],
  },
  {
    name: "hero-section-02",
    title: "Hero Section 02",
    description: "Modern landing page hero section with badge, headline and avatar social proof.",
    categories: ["landing"],
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "badge", "avatar"],
  },
  {
    name: "ai-writing-assistance",
    title: "AI Writing Assistant",
    description: "AI writing assistant panel with assistant, blog and pro modes and a prompt field.",
    categories: ["ai-tab"],
    dependencies: ["lucide-react", "nucleo-glass"],
    registryDependencies: ["button", "dropdown-menu"],
  },
  {
    name: "block-01",
    title: "Block 01",
    description: "AI feature showcase with smart summarizer, creative prompts, document analysis and engagement metrics cards.",
    categories: ["blocks"],
    dependencies: ["nucleo-glass"],
  },
  {
    name: "notification-bento",
    title: "Notification Bento",
    description: "A four-panel notification bento: a pure-CSS metallic bell on a lit dot-matrix field, recent activity feed, unread counter and delivery-channel toggles, with drifting holographic smoke on hover.",
    categories: ["bento", "blocks"],
    dependencies: ["motion", "lucide-react"],
    css: {
      ".d2-smoke": {
        "pointer-events": "none",
        "opacity": "0",
        "background": "linear-gradient(135deg, #785cff 0%, #dc28af 50%, #ff683a 100%)",
        "mix-blend-mode": "multiply",
        "-webkit-mask-image": "url(\"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='500'%20height='500'%3E%3Cfilter%20id='s'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.011'%20numOctaves='3'%20seed='6'%20stitchTiles='stitch'/%3E%3CfeGaussianBlur%20stdDeviation='4'/%3E%3CfeComponentTransfer%3E%3CfeFuncA%20type='gamma'%20exponent='3.4'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect%20width='500'%20height='500'%20filter='url(%23s)'/%3E%3C/svg%3E\")",
        "mask-image": "url(\"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='500'%20height='500'%3E%3Cfilter%20id='s'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.011'%20numOctaves='3'%20seed='6'%20stitchTiles='stitch'/%3E%3CfeGaussianBlur%20stdDeviation='4'/%3E%3CfeComponentTransfer%3E%3CfeFuncA%20type='gamma'%20exponent='3.4'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect%20width='500'%20height='500'%20filter='url(%23s)'/%3E%3C/svg%3E\")",
        "-webkit-mask-size": "320% 320%",
        "mask-size": "320% 320%",
        "-webkit-mask-repeat": "no-repeat",
        "mask-repeat": "no-repeat",
        "-webkit-mask-position": "46% 74%",
        "mask-position": "46% 74%",
        "transition": "opacity 0.8s ease",
        "will-change": "mask-position, opacity"
      },
      ".dark .d2-smoke": {
        "background": "linear-gradient(135deg, #7dcfff 0%, #56daff 50%, #b8e5ff 100%)",
        "mix-blend-mode": "plus-lighter"
      },
      "[data-hovered=\"true\"] .d2-smoke": {
        "opacity": "0.55",
        "transition-duration": "0s"
      },
      ".dark [data-hovered=\"true\"] .d2-smoke": {
        "opacity": "0.4"
      },
      ".d2-dots": {
        "mix-blend-mode": "multiply",
        "transition": "opacity 0.5s, filter 0.5s"
      },
      ".dark .d2-dots": {
        "mix-blend-mode": "plus-lighter"
      },
      ".dark .d2-bright .d2-dots": {
        "opacity": "0.9"
      },
      "[data-hovered=\"true\"] .d2-dots": {
        "opacity": "1",
        "transition-duration": "0s"
      },
      ".dark .d2-bright [data-hovered=\"true\"] .d2-dots": {
        "opacity": "1",
        "filter": "brightness(1.6) saturate(1.25)"
      },
      "[data-hovered=\"true\"] .d2-hero-dots": {
        "opacity": "0.85"
      }
    },
  },
  {
    name: "bento-02",
    title: "Bento 02",
    description: "A five-card feature bento with metallic-gradient glyphs on lifting icon tiles, a dot-matrix texture and color-dodged glow revealed on hover, and a holographic brand ring tracing each card. Motion-driven, theme-aware, and reduced-motion aware.",
    categories: ["bento", "blocks"],
    dependencies: ["motion"],
    css: {
      ".bento2-card": {
        "position": "relative",
        "box-shadow": "0 2px 3.8px 0 rgba(0, 0, 0, 0.12)",
        "transition": "box-shadow 0.3s cubic-bezier(0.22, 1, 0.36, 1)"
      },
      ".dark .bento2-card": {
        "box-shadow": "0 8px 24px 0 rgba(0, 0, 0, 0.6)"
      },
      ".bento2-card::before": {
        "content": "\"\"",
        "position": "absolute",
        "inset": "0",
        "border-radius": "inherit",
        "padding": "1px",
        "background": "linear-gradient(105deg, #56daff 0%, #a8ff80 20%, #fff4a3 38%, #ff9cc8 56%, #c28aff 74%, #56daff 100%)",
        "-webkit-mask": "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        "-webkit-mask-composite": "xor",
        "mask": "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        "mask-composite": "exclude",
        "opacity": "0",
        "transition": "opacity 0.3s ease",
        "pointer-events": "none"
      },
      ".bento2-tile": {
        "box-shadow": "6px 5px 0.6px 0 rgba(0, 0, 0, 0.2)",
        "transition": "box-shadow 0.3s cubic-bezier(0.22, 1, 0.36, 1)"
      },
      ".dark .bento2-tile": {
        "box-shadow": "6px 5px 0.6px 0 rgba(0, 0, 0, 0.5)"
      },
      "@media (hover: hover)": {
        ".bento2-card:hover": {
          "box-shadow": "0 12px 28px 0 rgba(0, 0, 0, 0.16)"
        },
        ".dark .bento2-card:hover": {
          "box-shadow": "0 16px 36px 0 rgba(0, 0, 0, 0.7)"
        },
        ".bento2-card:hover::before": {
          "opacity": "0.9"
        },
        ".bento2-card:hover .bento2-tile": {
          "box-shadow": "10px 13px 16.5px 0 rgba(0, 0, 0, 0.18)"
        },
        ".dark .bento2-card:hover .bento2-tile": {
          "box-shadow": "10px 13px 18px 0 rgba(0, 0, 0, 0.55)"
        }
      }
    },
    cssVars: {
      "light": {
        "d2-flash-gradient": "radial-gradient(circle at center, #12D132 0%, #785CFF 27%, #FF683A 57%, #DC28AF 75%, #15588B 100%)"
      },
      "dark": {
        "d2-flash-gradient": "linear-gradient(270deg, #56DAFF 0%, #A8FF80 18%, #FFF4A3 35%, #FF9CC8 55%, #C28AFF 75%, #56DAFF 100%)"
      }
    },
  },
  {
    name: "bento-03",
    title: "Bento 03",
    description: "A flat 3×2 feature grid on thin edge-masked rules — no cards, no fills. Each cell pairs a recessed keycap icon tile with a sans-serif title and monospace description; on hover the tile's inner shadow flips inward and the icon cross-fades from grey to the D2 holographic gradient. Motion-driven, reduced-motion aware.",
    categories: ["bento", "blocks"],
    dependencies: ["lucide-react", "motion"],
  },
  {
    name: "bento-04",
    title: "Bento 04",
    description: "A four-card services bento on marching dashed blueprint frames. Hover blooms each card's icon from blue to the D2 holographic gradient, scrambles the Clean Code snippet from grey to syntax colour, brightens the Web Design screen wash and speeds up the Future Forward brand marquees. Responsive down to mobile — the grid restacks and the card illustrations shift rather than shrink — and below lg, where there is no pointer, a tap plays the hover state for a few seconds instead. GSAP-driven, theme-aware and reduced-motion aware.",
    categories: ["bento", "blocks"],
    dependencies: ["gsap", "@gsap/react"],
  },
  {
    name: "bento-05",
    title: "Bento 05",
    description: "A four-card studio bento on a masked dot field. Each card is a Figma gradient export carrying its own glass fill and 16px border; an ambilight sampled from the artwork blooms behind the grid as the section scrolls through, and the cards rise and brighten on the same switch. The bolt card lights its own grain with a radar ping, the AI card runs five out-of-phase sweeps down its stripes, and the globe card spins a cobe sphere with projected visitor chips. Below lg the section becomes a still picture — no ambilight, no ripple, no sphere — and the artwork is rasterised to a canvas once instead of re-running eighteen SVG blurs per paint; the globe card swaps the sphere for the stat deck it was carrying. Theme-aware and reduced-motion aware throughout.",
    categories: ["bento", "blocks"],
    dependencies: ["cobe@^0.6.4", "motion", "lucide-react"],
  },
  {
    name: "metallic-shimmer",
    title: "Metallic Shimmer",
    description: "Brushed-metal text: a bright band travels across the glyphs like a reflection, not a glow. Wraps any inline content, flips its stops per theme, and holds still under reduced motion.",
    categories: ["text", "blocks"],
    css: {
      "@keyframes d2-metallic-shimmer": {
        "0%, 100%": {
          "background-position": "0% 50%"
        },
        "50%": {
          "background-position": "100% 50%"
        }
      },
      ".d2-metallic-shimmer": {
        "background-size": "200% 100%",
        "animation": "d2-metallic-shimmer 6s ease-in-out infinite"
      },
      "@media (prefers-reduced-motion: reduce)": {
        ".d2-metallic-shimmer": {
          "animation": "none"
        }
      }
    },
  },
  {
    name: "progress-bar",
    title: "Progress Bar",
    description: "A frosted-glass progress pill with technical-drawing leader lines bracketing a monospace readout. Three levels of chrome — full, bar, plain — and two fill styles: a 6px beam or a three-row dot matrix. Every surface property is themeable — fill (solid or gradient), stroke, backdrop blur, drop and inner shadow — with glass and opaque presets shipped for light and dark. All colours resolve to oklch(), and fillFilter dresses the gradient alone so a caller can animate the value without touching the type or the ticks.",
    categories: ["progress", "blocks"],
  },
  {
    name: "button-matt",
    title: "Matte Button",
    description: "A matte chip button with a holographic rim: three blurred glows pinned under the top edge, a bounce light along the bottom, and a gradient-clipped label and mask-painted icon. Four shadcn sizes with the corner curvature held constant, an expo-out hover that lifts the chip and pushes the ink, and a light theme that is the same layer stack with swapped tokens and a multiplied rim. Every custom property is defined on the button, so it needs nothing from the host stylesheet.",
    categories: ["button", "blocks"],
  },
  // shadcn/ui primitives, pulled from new-york-v4 by `pnpm shadcn:sync`. The
  // base every D2 use case is built on, and the thing D2 designs over: a
  // Each is drawn on /components from its demo in registry/default/examples;
  // designed use cases built on them are their own items on /blocks.
  // Siblings are named by full URL so `@d2/<name>` installs D2's own copies.
  {
    name: "id-card",
    title: "ID Card",
    description: "An event badge on a D2 strap: a portrait, name, role and a short about, with contact links at the foot. The strap is a rope under gravity, so drag the card and it swings; click it and it turns over to a printed back. The faces are painted on a canvas from the card's own palette and repainted when the theme flips, and the links stay real links, with a keyboard plate under the card for screen readers. Give its parent a height.",
    categories: ["data-display"],
    dependencies: ["lucide-react"],
    shelf: "components",
    image: "/ui/id-card-b4f26b28.jpg",
    status: "available",
    added: "2026-10-28",
  },
  {
    name: "accordion",
    title: "Accordion",
    description: "A vertically stacked set of interactive headings that each reveal a section of content.",
    categories: ["layout"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/accordion.jpg",
    status: "available",
  },
  {
    name: "alert",
    title: "Alert",
    description: "Displays a callout for user attention.",
    categories: ["feedback"],
    shelf: "components",
    image: "/ui/alert.jpg",
    status: "available",
  },
  {
    name: "alert-dialog",
    title: "Alert Dialog",
    description: "A modal dialog that interrupts the user with important content and expects a response.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/alert-dialog.jpg",
    status: "available",
  },
  {
    name: "aspect-ratio",
    title: "Aspect Ratio",
    description: "Displays content within a desired ratio.",
    categories: ["layout"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/aspect-ratio.jpg",
    status: "available",
  },
  {
    name: "attachment",
    title: "Attachment",
    description: "A file attachment chip with a preview, name, size and a remove action.",
    categories: ["chat"],
    dependencies: ["radix-ui"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/attachment.jpg",
    status: "available",
  },
  {
    name: "avatar",
    title: "Avatar",
    description: "An image element with a fallback for representing the user.",
    categories: ["data-display"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/avatar.jpg",
    status: "available",
  },
  {
    name: "badge",
    title: "Badge",
    description: "Displays a badge or a component that looks like a badge.",
    categories: ["data-display"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/badge.jpg",
    status: "available",
  },
  {
    name: "breadcrumb",
    title: "Breadcrumb",
    description: "Displays the path to the current resource using a hierarchy of links.",
    categories: ["navigation"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/breadcrumb.jpg",
    status: "available",
  },
  {
    name: "bubble",
    title: "Bubble",
    description: "A chat message bubble that aligns and colours itself by sender.",
    categories: ["chat"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/bubble.jpg",
    status: "available",
  },
  {
    name: "button",
    title: "Button",
    description: "Displays a button or a component that looks like a button.",
    categories: ["actions"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/button.jpg",
    status: "available",
  },
  {
    name: "button-group",
    title: "Button Group",
    description: "A container that groups related buttons together with consistent styling.",
    categories: ["actions"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/separator.json",
    ],
    shelf: "components",
    image: "/ui/button-group.jpg",
    status: "available",
  },
  {
    name: "calendar",
    title: "Calendar",
    description: "A date field component that allows users to enter and edit a date.",
    categories: ["forms"],
    dependencies: ["react-day-picker@latest", "date-fns"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/calendar.jpg",
    status: "available",
  },
  {
    name: "card",
    title: "Card",
    description: "Displays a card with header, content, and footer.",
    categories: ["data-display"],
    shelf: "components",
    image: "/ui/card.jpg",
    status: "available",
  },
  {
    name: "carousel",
    title: "Carousel",
    description: "A carousel with motion and swipe built using Embla.",
    categories: ["data-display"],
    dependencies: ["embla-carousel-react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/carousel.jpg",
    status: "available",
  },
  {
    name: "chart",
    title: "Chart",
    description: "Beautiful charts built using Recharts, themed from CSS variables.",
    categories: ["data-display"],
    dependencies: ["recharts@3.8.0", "lucide-react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/card.json",
    ],
    shelf: "components",
    image: "/ui/chart.jpg",
    status: "available",
  },
  {
    name: "checkbox",
    title: "Checkbox",
    description: "A control that allows the user to toggle between checked and not checked.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/checkbox.jpg",
    status: "available",
  },
  {
    name: "collapsible",
    title: "Collapsible",
    description: "An interactive component which expands and collapses a panel.",
    categories: ["layout"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/collapsible.jpg",
    status: "available",
  },
  {
    name: "combobox",
    title: "Combobox",
    description: "Autocomplete input and command palette with a list of suggestions.",
    categories: ["forms"],
    dependencies: ["@base-ui/react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/input-group.json",
    ],
    shelf: "components",
    image: "/ui/combobox.jpg",
    status: "available",
  },
  {
    name: "command",
    title: "Command",
    description: "Fast, composable, unstyled command menu for React.",
    categories: ["overlays"],
    dependencies: ["cmdk"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/dialog.json",
    ],
    shelf: "components",
    image: "/ui/command.jpg",
    status: "available",
  },
  {
    name: "context-menu",
    title: "Context Menu",
    description: "Displays a menu to the user, such as a set of actions or functions, triggered by a right click.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/context-menu.jpg",
    status: "available",
  },
  {
    name: "dialog",
    title: "Dialog",
    description: "A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/dialog.jpg",
    status: "available",
  },
  {
    name: "direction",
    title: "Direction",
    description: "A provider that sets the reading direction, left-to-right or right-to-left, for the components beneath it.",
    categories: ["layout"],
    shelf: "components",
    image: "/ui/direction.jpg",
    status: "available",
  },
  {
    name: "drawer",
    title: "Drawer",
    description: "A drawer component that slides in from the bottom or sides of the screen.",
    categories: ["overlays"],
    dependencies: ["vaul"],
    shelf: "components",
    image: "/ui/drawer.jpg",
    status: "available",
  },
  {
    name: "dropdown-menu",
    title: "Dropdown Menu",
    description: "Displays a menu to the user, such as a set of actions or functions, triggered by a button.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/dropdown-menu.jpg",
    status: "available",
  },
  {
    name: "empty",
    title: "Empty",
    description: "Use the Empty component to display an empty state.",
    categories: ["feedback"],
    shelf: "components",
    image: "/ui/empty.jpg",
    status: "available",
  },
  {
    name: "field",
    title: "Field",
    description: "Combine labels, controls, and help text to compose accessible form fields and grouped inputs.",
    categories: ["forms"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/label.json",
      "https://ui.d2studio.dev/r/separator.json",
    ],
    shelf: "components",
    image: "/ui/field.jpg",
    status: "available",
  },
  {
    name: "form",
    title: "Form",
    description: "Building forms with React Hook Form and Zod.",
    categories: ["forms"],
    dependencies: ["radix-ui", "@hookform/resolvers", "zod", "react-hook-form"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/label.json",
    ],
    shelf: "components",
    image: "/ui/form.jpg",
    status: "available",
  },
  {
    name: "hover-card",
    title: "Hover Card",
    description: "For sighted users to preview content available behind a link.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/hover-card.jpg",
    status: "available",
  },
  {
    name: "input",
    title: "Input",
    description: "Displays a form input field or a component that looks like an input field.",
    categories: ["forms"],
    shelf: "components",
    image: "/ui/input.jpg",
    status: "available",
  },
  {
    name: "input-group",
    title: "Input Group",
    description: "Add addons, buttons and helper content to inputs.",
    categories: ["forms"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/input.json",
      "https://ui.d2studio.dev/r/textarea.json",
    ],
    shelf: "components",
    image: "/ui/input-group.jpg",
    status: "available",
  },
  {
    name: "input-otp",
    title: "Input OTP",
    description: "Accessible one-time password component with copy paste functionality.",
    categories: ["forms"],
    dependencies: ["input-otp"],
    shelf: "components",
    image: "/ui/input-otp.jpg",
    status: "available",
  },
  {
    name: "item",
    title: "Item",
    description: "A versatile component to display any content: media, title, description and actions.",
    categories: ["data-display"],
    dependencies: ["radix-ui"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/separator.json",
    ],
    shelf: "components",
    image: "/ui/item.jpg",
    status: "available",
  },
  {
    name: "kbd",
    title: "Kbd",
    description: "Used to display textual user input from a keyboard.",
    categories: ["data-display"],
    shelf: "components",
    image: "/ui/kbd.jpg",
    status: "available",
  },
  {
    name: "label",
    title: "Label",
    description: "Renders an accessible label associated with controls.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/label.jpg",
    status: "available",
  },
  {
    name: "marker",
    title: "Marker",
    description: "A small inline marker for flagging state, such as unread, new or pinned.",
    categories: ["chat"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/marker.jpg",
    status: "available",
  },
  {
    name: "menubar",
    title: "Menubar",
    description: "A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.",
    categories: ["navigation"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/menubar.jpg",
    status: "available",
  },
  {
    name: "message",
    title: "Message",
    description: "A chat message row: avatar, author, timestamp and content.",
    categories: ["chat"],
    shelf: "components",
    image: "/ui/message.jpg",
    status: "available",
  },
  {
    name: "message-scroller",
    title: "Message Scroller",
    description: "A chat transcript scroller that sticks to the newest message and offers a jump-to-latest button.",
    categories: ["chat"],
    dependencies: ["@shadcn/react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/message-scroller.jpg",
    status: "available",
  },
  {
    name: "native-select",
    title: "Native Select",
    description: "A styled native HTML select element with consistent design system integration.",
    categories: ["forms"],
    shelf: "components",
    image: "/ui/native-select.jpg",
    status: "available",
  },
  {
    name: "navigation-menu",
    title: "Navigation Menu",
    description: "A collection of links for navigating websites.",
    categories: ["navigation"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/navigation-menu.jpg",
    status: "available",
  },
  {
    name: "pagination",
    title: "Pagination",
    description: "Pagination with page navigation, next and previous links.",
    categories: ["navigation"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
    ],
    shelf: "components",
    image: "/ui/pagination.jpg",
    status: "available",
  },
  {
    name: "popover",
    title: "Popover",
    description: "Displays rich content in a portal, triggered by a button.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/popover.jpg",
    status: "available",
  },
  {
    name: "progress",
    title: "Progress",
    description: "Displays an indicator showing the completion progress of a task.",
    categories: ["feedback"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/progress.jpg",
    status: "available",
  },
  {
    name: "radio-group",
    title: "Radio Group",
    description: "A set of checkable buttons, known as radio buttons, where no more than one can be checked at a time.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/radio-group.jpg",
    status: "available",
  },
  {
    name: "resizable",
    title: "Resizable",
    description: "Accessible resizable panel groups and layouts with keyboard support.",
    categories: ["layout"],
    dependencies: ["react-resizable-panels@^3"],
    shelf: "components",
    image: "/ui/resizable.jpg",
    status: "available",
  },
  {
    name: "scroll-area",
    title: "Scroll Area",
    description: "Augments native scroll functionality for custom, cross-browser styling.",
    categories: ["layout"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/scroll-area.jpg",
    status: "available",
  },
  {
    name: "select",
    title: "Select",
    description: "Displays a list of options for the user to pick from, triggered by a button.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/select.jpg",
    status: "available",
  },
  {
    name: "separator",
    title: "Separator",
    description: "Visually or semantically separates content.",
    categories: ["layout"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/separator.jpg",
    status: "available",
  },
  {
    name: "sheet",
    title: "Sheet",
    description: "Extends the Dialog component to display content that complements the main content of the screen.",
    categories: ["overlays"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/sheet.jpg",
    status: "available",
  },
  {
    name: "sidebar",
    title: "Sidebar",
    description: "A composable, themeable and customizable sidebar component.",
    categories: ["navigation"],
    dependencies: ["radix-ui", "class-variance-authority", "lucide-react"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/button.json",
      "https://ui.d2studio.dev/r/separator.json",
      "https://ui.d2studio.dev/r/sheet.json",
      "https://ui.d2studio.dev/r/tooltip.json",
      "https://ui.d2studio.dev/r/input.json",
      "https://ui.d2studio.dev/r/use-mobile.json",
      "https://ui.d2studio.dev/r/skeleton.json",
    ],
    cssVars: {
      "theme": {
        "color-sidebar": "var(--sidebar)",
        "color-sidebar-foreground": "var(--sidebar-foreground)",
        "color-sidebar-primary": "var(--sidebar-primary)",
        "color-sidebar-primary-foreground": "var(--sidebar-primary-foreground)",
        "color-sidebar-accent": "var(--sidebar-accent)",
        "color-sidebar-accent-foreground": "var(--sidebar-accent-foreground)",
        "color-sidebar-border": "var(--sidebar-border)",
        "color-sidebar-ring": "var(--sidebar-ring)"
      },
      "light": {
        "sidebar": "oklch(0.985 0 0)",
        "sidebar-foreground": "oklch(0.145 0 0)",
        "sidebar-primary": "oklch(0.205 0 0)",
        "sidebar-primary-foreground": "oklch(0.985 0 0)",
        "sidebar-accent": "oklch(0.97 0 0)",
        "sidebar-accent-foreground": "oklch(0.205 0 0)",
        "sidebar-border": "oklch(0.922 0 0)",
        "sidebar-ring": "oklch(0.708 0 0)"
      },
      "dark": {
        "sidebar": "oklch(0.205 0 0)",
        "sidebar-foreground": "oklch(0.985 0 0)",
        "sidebar-primary": "oklch(0.488 0.243 264.376)",
        "sidebar-primary-foreground": "oklch(0.985 0 0)",
        "sidebar-accent": "oklch(0.269 0 0)",
        "sidebar-accent-foreground": "oklch(0.985 0 0)",
        "sidebar-border": "oklch(1 0 0 / 10%)",
        "sidebar-ring": "oklch(0.556 0 0)"
      }
    },
    shelf: "components",
    image: "/ui/sidebar.jpg",
    status: "available",
  },
  {
    name: "skeleton",
    title: "Skeleton",
    description: "Use to show a placeholder while content is loading.",
    categories: ["feedback"],
    shelf: "components",
    image: "/ui/skeleton.jpg",
    status: "available",
  },
  {
    name: "slider",
    title: "Slider",
    description: "An input where the user selects a value from within a given range.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/slider.jpg",
    status: "available",
  },
  {
    name: "sonner",
    title: "Sonner",
    description: "An opinionated toast component for React.",
    categories: ["feedback"],
    dependencies: ["sonner", "next-themes"],
    shelf: "components",
    image: "/ui/sonner.jpg",
    status: "available",
  },
  {
    name: "spinner",
    title: "Spinner",
    description: "An indicator that can be used to show a loading state.",
    categories: ["feedback"],
    dependencies: ["class-variance-authority"],
    shelf: "components",
    image: "/ui/spinner.jpg",
    status: "available",
  },
  {
    name: "switch",
    title: "Switch",
    description: "A control that allows the user to toggle between checked and not checked.",
    categories: ["forms"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/switch.jpg",
    status: "available",
  },
  {
    name: "table",
    title: "Table",
    description: "A responsive table component.",
    categories: ["data-display"],
    shelf: "components",
    image: "/ui/table.jpg",
    status: "available",
  },
  {
    name: "tabs",
    title: "Tabs",
    description: "A set of layered sections of content, known as tab panels, that are displayed one at a time.",
    categories: ["navigation"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/tabs.jpg",
    status: "available",
  },
  {
    name: "textarea",
    title: "Textarea",
    description: "Displays a form textarea or a component that looks like a textarea.",
    categories: ["forms"],
    shelf: "components",
    image: "/ui/textarea.jpg",
    status: "available",
  },
  {
    name: "toggle",
    title: "Toggle",
    description: "A two-state button that can be either on or off.",
    categories: ["actions"],
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/toggle.jpg",
    status: "available",
  },
  {
    name: "toggle-group",
    title: "Toggle Group",
    description: "A set of two-state buttons that can be toggled on or off.",
    categories: ["actions"],
    dependencies: ["radix-ui"],
    registryDependencies: [
      "https://ui.d2studio.dev/r/toggle.json",
    ],
    shelf: "components",
    image: "/ui/toggle-group.jpg",
    status: "available",
  },
  {
    name: "tooltip",
    title: "Tooltip",
    description: "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
    categories: ["overlays"],
    docs: "The `tooltip` component has been added. Wrap your app in `TooltipProvider` (from `@/components/ui/tooltip`), usually in app/layout.tsx.",
    dependencies: ["radix-ui"],
    shelf: "components",
    image: "/ui/tooltip.jpg",
    status: "available",
  },
  {
    name: "use-mobile",
    title: "Use Mobile",
    description: "A hook that reports whether the viewport is below the mobile breakpoint.",
    categories: ["hook"],
  },
  {
    name: "d2-card",
    title: "D2 Card",
    description: "The card surface pricing-01 is built on: header, content, footer and a title/description pair.",
    categories: ["ui"],
  },
  {
    name: "pixel-spinner",
    title: "Pixel Spinner",
    description: "The pixel-grid spinner engine every spinner preset builds on.",
    categories: ["spinner"],
  },
  {
    name: "power-chip",
    title: "Power Chip",
    description: "An animated SVG illustration: a RAW chip charges and sends power along six wires to the tiles around it. Plain SVG and CSS, light and dark.",
    categories: ["illustration"],
  },
  {
    name: "raw-chip",
    title: "RAW Chip",
    description: "The RAW chip from Power Chip on its own: a static SVG illustration with no dependencies.",
    categories: ["illustration"],
  },
  {
    name: "moon-tile-01",
    title: "Moon Tile",
    description: "A night tile: a crescent moon rises over a bank of clouds, then the clouds sway in parallax while a sparkle twinkles and two stars blink. Plays twice once it scrolls into view, with a replay button. Light and dark, reduced-motion aware.",
    categories: ["illustration"],
    dependencies: ["lucide-react"],
  },
  {
    name: "moon-tile-02",
    title: "Moon Window",
    description: "A night window: a pale moon rises from behind dark hills in a round pane of stars, then the hills roll like a swell, the stars twinkle in three sets and the halo and sky glow breathe. Plays twice once it scrolls into view, with a replay button. Light and dark, reduced-motion aware.",
    categories: ["illustration"],
    dependencies: ["lucide-react"],
  },
  {
    name: "moon-tile-03",
    title: "Moon Card",
    description: "A tipped night card on dashed layout guides: a crescent moon rises from behind a bank of clouds, then a small cloud drifts across it while the banks sway in parallax, a sparkle twinkles and two stars blink. Plays twice once it scrolls into view, with a replay button. Light and dark, reduced-motion aware.",
    categories: ["illustration"],
    dependencies: ["lucide-react"],
  },
  {
    name: "particle-portrait",
    title: "Particle Portrait",
    description: "A canvas particle-morph illustration: 12,000 dots spawn at random, spring onto pixel positions sampled from an image's opaque mask, and each keeps the colour of the pixel it landed on, so the portrait paints itself out of noise. The pointer attracts the field with quadratic falloff inside a 79px radius, and settled particles drift. The source image travels with the block as an inlined data URI, so `npx shadcn add` copies the artwork as well as the code. Reduced-motion aware: it renders the settled frame and stops.",
    categories: ["illustration"],
  },
  {
    name: "particle-owl",
    title: "Particle Owl",
    description: "The same canvas particle-morph engine at a coarser grain: 7,100 dots at 2.8px spring onto pixel positions sampled from a neon owl's mask, each keeping the colour of the pixel it landed on, and each twinkling on its own phase at 2.35Hz. The pointer attracts the field with quadratic falloff inside a 109px radius. The source image travels with the block as an inlined data URI, so `npx shadcn add` copies the artwork as well as the code. Reduced-motion aware: it renders the settled frame and stops.",
    categories: ["illustration"],
  },
  {
    name: "particle-lion",
    title: "Particle Lion",
    description: "The same canvas particle-morph engine over edge-to-edge artwork: 7,000 dots at 2.8px spring onto pixel positions sampled from a psychedelic lion, each keeping the colour of the pixel it landed on and twinkling on its own phase at 1Hz. Nothing is masked out: the whole square is the subject, so the field reads as a pointillist print of it. The pointer attracts the field with quadratic falloff inside a 171px radius. The source image travels with the block as an inlined data URI, so `npx shadcn add` copies the artwork as well as the code. Reduced-motion aware: it renders the settled frame and stops.",
    categories: ["illustration"],
  },
  {
    name: "github-tv",
    title: "GitHub TV",
    description: "A bolted metal chip around a tiny CRT playing the Octocat as a 16x16 pixel grid, mounted in the same thick token frame the particle illustrations wear. On hover a four-frame rainbow ripple washes across the mark and the chip lifts. No JavaScript and no canvas: opacity is the only animated property, and the whole icon is one grid of empty spans. Theme-aware and reduced-motion aware.",
    categories: ["illustration"],
  },
  {
    name: "coffee-tv",
    title: "Coffee TV",
    description: "A bolted metal chip around a tiny CRT playing a Buy Me a Coffee cup as a 16x16 pixel grid, mounted in the same thick token frame the particle illustrations wear. The steam drifts on a per-cell keyframe loop, with a plus-lighter pass over the same grid for the amber bloom, and the chip lifts on hover. No JavaScript and no canvas: opacity is the only animated property. Theme-aware and reduced-motion aware.",
    categories: ["illustration"],
  },
];

/**
 * Spinner presets from lib/spinner-patterns.ts that ship as installable items.
 * Named rather than taken wholesale: the whole `pro-*` set is sold on
 * pro.d2studio.dev and is only advertised here, so publishing one is a decision
 * rather than a side effect of it existing in the library.
 */
export const PUBLISHED_SPINNERS: string[] = [
  "spiral-in-5",
  "ring-4-cw",
  "dual-ring-5",
  "vortex-in",
  "col-wave-5",
  "swell-roll",
  "rain-4",
  "tide-roll",
  "billboard-tiles",
  "ripple-out",
];

/** The half of the library the browse shelf draws. */
// Newest first: dated items lead, undated keep file order (sort is stable).
export const SHELVED: BlockDef[] = BLOCK_LIBRARY.filter((b) => b.shelf).sort((a, b) =>
  (b.added ?? "").localeCompare(a.added ?? ""),
);

export const findBlock = (name: string): BlockDef | undefined =>
  BLOCK_LIBRARY.find((b) => b.name === name);
