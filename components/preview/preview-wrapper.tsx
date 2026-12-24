"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ResizablePanelGroup,
  ResizablePanel,
} from "@/components/ui/resizable";
import type { ImperativePanelHandle } from "react-resizable-panels";
import {
  Monitor,
  Tablet,
  Smartphone,
  Check,
  Terminal,
  Maximize2,
  Expand,
  Shrink,
  ExternalLink,
  RefreshCw,
  Eye,
  Code,
  Lock,
} from "lucide-react";
import { cn, copyText } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { SyntaxHighlighter } from "@/components/ui/syntax-highlighter";
import { CopyPromptMenu } from "@/components/preview/copy-prompt-menu";
import type { PromptInfo } from "@/lib/block-prompt";
import { ComingSoonSpinner } from "@/components/preview/coming-soon-spinner";

type AccessTier = "free" | "pro";

interface PreviewWrapperProps {
  children: React.ReactNode;
  componentName: string;
  /** The page heading, drawn at the start of the toolbar ahead of the tier tag. */
  title?: React.ReactNode;
  code?: string;
  /** The built item's files, for the Code tab's download (zip when several). */
  files?: { path: string; content: string }[];
  /** With `files`, adds the "Copy prompt" menu: the block as a full prompt. */
  prompt?: PromptInfo;
  className?: string;
  minHeight?: string;
  iframeHeight?: number;
  codeStatus?: "coming_soon" | "available";
  isNew?: boolean;
  accessTier?: AccessTier;
  /**
   * Where the block sits when the preview is full screen and shorter than the
   * screen: at the top like a page section, or at the bottom like a footer.
   */
  stageAlign?: "start" | "end";
}

// Safari before 16.4 (and iPadOS) only has the prefixed Fullscreen API; iPhone
// Safari has none for elements at all.
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function currentFullscreenElement() {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function fullscreenSupported() {
  const doc = document as FullscreenDocument;
  const probe = document.documentElement as FullscreenElement;
  return Boolean(
    (doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled) &&
      (probe.requestFullscreen || probe.webkitRequestFullscreen),
  );
}

const noopSubscribe = () => () => {};

// A tap has no "leave", so on touch the hover look is played for a moment and
// then reverts on its own instead of sticking until the next tap elsewhere.
function useTapFlash(ms = 900) {
  const [tapped, setTapped] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const onPointerDown = React.useCallback(
    (event: React.PointerEvent) => {
      if (event.pointerType !== "touch") return;
      setTapped(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setTapped(false), ms);
    },
    [ms],
  );
  return { tapped, onPointerDown };
}

// Named properties only (the Button base carries transition-all). Hover and
// colour use `ease`; the button enters with a strong ease-out and a 2px blur.
const FULLSCREEN_BUTTON_MOTION =
  "transition-[color,background-color,opacity,filter,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 starting:blur-[2px] starting:scale-[0.97] motion-reduce:starting:scale-100 data-[tapped]:bg-accent data-[tapped]:text-foreground";

export function PreviewWrapper({
  children,
  componentName,
  title,
  code,
  files,
  prompt,
  className,
  minHeight = "400px",
  iframeHeight = 930,
  codeStatus = "available",
  isNew = false,
  accessTier = "free",
  stageAlign = "start",
}: PreviewWrapperProps) {
  const [view, setView] = React.useState<"preview" | "code">("preview");
  const [copiedInstall, setCopiedInstall] = React.useState(false);
  const resizablePanelRef = React.useRef<ImperativePanelHandle>(null);
  const [currentSize, setCurrentSize] = React.useState(100);
  const [key, setKey] = React.useState(0);

  const installCommand = `npx shadcn@latest add @d2/${componentName.toLowerCase()}`;

  const handleCopyInstall = React.useCallback(async () => {
    await copyText(installCommand);
    track("copy_install", { block: componentName.toLowerCase(), source: "page" });
    setCopiedInstall(true);
    setTimeout(() => setCopiedInstall(false), 2000);
  }, [installCommand, componentName]);

  const handleSizeChange = React.useCallback((value: string) => {
    const size = parseInt(value);
    setCurrentSize(size);
    if (resizablePanelRef?.current) {
      resizablePanelRef.current.resize(size);
    }
  }, []);

  const handleRefresh = React.useCallback(() => {
    setKey((prev) => prev + 1);
  }, []);

  const handleMaximize = React.useCallback(() => {
    handleSizeChange("100");
  }, [handleSizeChange]);

  // ---- Full screen --------------------------------------------------------
  // The stage (not the whole frame) goes full screen, so the block fills the
  // screen edge to edge. The toolbar is outside it, so an exit button floats
  // inside the stage while it is up; Esc exits too, natively.
  const stageRef = React.useRef<HTMLDivElement>(null);
  const toolbarFullscreenRef = React.useRef<HTMLButtonElement>(null);
  const exitFullscreenRef = React.useRef<HTMLButtonElement>(null);
  const sizeBeforeFullscreen = React.useRef<number | null>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const canFullscreen = React.useSyncExternalStore(
    noopSubscribe,
    fullscreenSupported,
    () => true,
  );
  const toolbarTap = useTapFlash();
  const exitTap = useTapFlash();

  // The block inside the iframe drops the preview page's padding while full
  // screen, so it sits across the screen the way it would across a page.
  const markFrame = React.useCallback((on: boolean) => {
    const doc = stageRef.current?.querySelector("iframe")?.contentDocument;
    doc?.documentElement.toggleAttribute("data-stage-fullscreen", on);
  }, []);

  React.useEffect(() => {
    const onChange = () => {
      const on = currentFullscreenElement() === stageRef.current && stageRef.current !== null;
      setIsFullscreen(on);
      markFrame(on);
      if (on) return;
      if (sizeBeforeFullscreen.current !== null) {
        handleSizeChange(String(sizeBeforeFullscreen.current));
        sizeBeforeFullscreen.current = null;
      }
      // The floating exit button is gone; hand focus back to the toolbar
      // control rather than letting it fall to <body>.
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (!active || active === document.body || stageRef.current?.contains(active)) {
          toolbarFullscreenRef.current?.focus({ preventScroll: true });
        }
      });
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, [handleSizeChange, markFrame]);

  React.useEffect(() => {
    if (isFullscreen) exitFullscreenRef.current?.focus({ preventScroll: true });
  }, [isFullscreen]);

  const handleFullscreen = React.useCallback(async () => {
    const stage = stageRef.current as FullscreenElement | null;
    if (!stage) return;

    if (currentFullscreenElement() === stage) {
      const doc = document as FullscreenDocument;
      await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      return;
    }

    // No element Fullscreen API (iPhone Safari): the bare preview in a tab is
    // the closest thing to the block filling the screen.
    if (!fullscreenSupported()) {
      const src = stage.querySelector("iframe")?.getAttribute("src");
      if (src) window.open(src, "_blank", "noopener,noreferrer");
      return;
    }

    // Full screen means the full width, whatever the size toggle says.
    if (currentSize !== 100) {
      sizeBeforeFullscreen.current = currentSize;
      handleSizeChange("100");
    }
    try {
      await (stage.requestFullscreen?.() ?? stage.webkitRequestFullscreen?.());
    } catch {
      // Refused (no user activation, or a permissions policy): put the size back.
      if (sizeBeforeFullscreen.current !== null) {
        handleSizeChange(String(sizeBeforeFullscreen.current));
        sizeBeforeFullscreen.current = null;
      }
    }
  }, [currentSize, handleSizeChange]);

  const fullscreenLabel = !canFullscreen
    ? "Open preview in a new tab"
    : isFullscreen
      ? "Exit full screen"
      : "Enter full screen";

  return (
    <div
      className={cn("relative w-full max-w-7xl border-x mx-auto", className)}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 screen-line-after screen-line-before">
        <div className="flex min-w-0 items-center justify-start gap-3">
          {title && <div className="flex min-w-0 items-center gap-2 pl-1">{title}</div>}
          {/* Tier and new badges, after the name when the page passes one. */}
          <div className="hidden items-center gap-2 px-1 sm:inline-flex">
            <AccessTierTag tier={accessTier} />
            {isNew && (
              <span className="relative inline-flex items-center overflow-hidden rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-[0_0_12px_oklch(0.7_0.2_50/0.5)]">
                <span className="relative z-10">New</span>
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full animate-[badge-shimmer_2.2s_linear_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  aria-hidden="true"
                />
              </span>
            )}
          </div>
          <div className="hidden h-4 w-px bg-border sm:block" />
          {/* Preview/Code Toggle */}
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as "preview" | "code")}
            className="hidden sm:flex"
          >
            <TabsList className="h-7 rounded-md p-0.5">
              <TabsTrigger
                value="preview"
                className="h-6 rounded-sm px-2.5 text-xs gap-1.5"
              >
                <Eye className="size-3.5" />
                Preview
              </TabsTrigger>
              <TabsTrigger
                value="code"
                className="h-6 rounded-sm px-2.5 text-xs gap-1.5"
              >
                <Code className="size-3.5" />
                Code
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Screen Size Selector - Only visible in preview mode */}
          {view === "preview" && (
            <>
              <div className="hidden h-4 w-px bg-border sm:block" />
              <ToggleGroup
                type="single"
                value={currentSize.toString()}
                onValueChange={handleSizeChange}
                className="hidden gap-1 sm:flex"
              >
                <ToggleGroupItem
                  value="100"
                  className="size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
                  title="Desktop"
                >
                  <Monitor className="size-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="60"
                  className="size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
                  title="Tablet"
                >
                  <Tablet className="size-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="30"
                  className="size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
                  title="Mobile"
                >
                  <Smartphone className="size-3.5" />
                </ToggleGroupItem>
              </ToggleGroup>
            </>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          {/* Refresh Button - Only in preview mode */}
          {view === "preview" && (
            <Button
              variant="ghost"
              size="sm"
              className="size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
              onClick={handleRefresh}
              title="Refresh preview"
            >
              <RefreshCw className="size-3.5" />
            </Button>
          )}

          {/* Full screen - only in preview mode */}
          {view === "preview" && (
            <Button
              ref={toolbarFullscreenRef}
              variant="ghost"
              size="sm"
              className={cn(
                "size-7 rounded-md p-0 text-muted-foreground hover:text-foreground",
                FULLSCREEN_BUTTON_MOTION,
              )}
              onClick={handleFullscreen}
              onPointerDown={toolbarTap.onPointerDown}
              data-tapped={toolbarTap.tapped || undefined}
              aria-label={fullscreenLabel}
              title={fullscreenLabel}
            >
              {canFullscreen ? (
                <span
                  aria-hidden
                  className="t-icon-swap"
                  data-state={isFullscreen ? "b" : "a"}
                >
                  <span className="t-icon" data-icon="a">
                    <Expand className="size-3.5" />
                  </span>
                  <span className="t-icon" data-icon="b">
                    <Shrink className="size-3.5" />
                  </span>
                </span>
              ) : (
                <ExternalLink aria-hidden className="size-3.5" />
              )}
            </Button>
          )}

          {/* Maximize Button - Only in preview mode */}
          {view === "preview" && currentSize !== 100 && (
            <Button
              variant="ghost"
              size="sm"
              className="size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
              onClick={handleMaximize}
              title="Maximize"
            >
              <Maximize2 className="size-3.5" />
            </Button>
          )}

          <div className="h-4 w-px bg-border" />

          {prompt && files && (
            <>
              <CopyPromptMenu info={prompt} files={files} />
              <div className="hidden h-4 w-px bg-border md:block" />
            </>
          )}

          {/* Install Command */}
          <Button
            variant="ghost"
            className="hidden h-7 gap-1.5 rounded-md px-2 font-mono text-xs text-muted-foreground hover:text-foreground md:flex"
            size="sm"
            onClick={handleCopyInstall}
          >
            {copiedInstall ? (
              <Check className="size-3.5 text-green-500" />
            ) : (
              <Terminal className="size-3.5" />
            )}
            <span className="hidden lg:inline">
              {installCommand}
            </span>
          </Button>
        </div>
      </div>

      {/* Preview/Code Content */}
      <div
        className="relative"
        style={
          {
            "--height": `${iframeHeight}px`,
          } as React.CSSProperties
        }
      >
        {view === "preview" ? (
          <div
            ref={stageRef}
            data-fullscreen={isFullscreen || undefined}
            className="relative w-full h-full data-fullscreen:overflow-y-auto data-fullscreen:overscroll-contain data-fullscreen:bg-background"
          >
            {isFullscreen && (
              <Button
                ref={exitFullscreenRef}
                variant="ghost"
                size="sm"
                className={cn(
                  "fixed top-3 right-3 z-30 size-9 rounded-md border border-border bg-background/90 p-0 text-muted-foreground shadow-sm hover:bg-accent hover:text-foreground",
                  FULLSCREEN_BUTTON_MOTION,
                )}
                onClick={handleFullscreen}
                onPointerDown={exitTap.onPointerDown}
                data-tapped={exitTap.tapped || undefined}
                aria-label="Exit full screen"
                title="Exit full screen (Esc)"
              >
                <Shrink aria-hidden className="size-4" />
              </Button>
            )}

            {/* Background Pattern */}
            <div
              className="absolute inset-0 -z-10 bg-background"
              style={{
                backgroundImage: `
                  linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
                  linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)
                `,
                backgroundSize: "24px 24px",
                backgroundPosition: "center center",
                opacity: 0.3,
              }}
            />

            <ResizablePanelGroup
              direction="horizontal"
              className="relative z-10 overflow-visible in-data-fullscreen:h-auto! in-data-fullscreen:min-h-full"
              onLayout={(sizes) => {
                setCurrentSize(Math.round(sizes[0] || 100));
              }}
            >
              <ResizablePanel
                ref={resizablePanelRef}
                className="relative bg-background"
                defaultSize={currentSize}
                minSize={20}
                maxSize={100}
              >
                <div
                  key={key}
                  className={cn(
                    "relative min-h-[400px] h-full w-full in-data-fullscreen:flex in-data-fullscreen:flex-col",
                    stageAlign === "end" && "in-data-fullscreen:justify-end",
                  )}
                  style={{ minHeight }}
                >
                  {children}
                </div>

                {/* Size Indicator */}
                {currentSize < 100 && (
                  <div className="absolute bottom-2 right-2 rounded bg-foreground/90 px-2 py-1 text-xs text-background">
                    {Math.round((currentSize / 100) * 1400)}px
                  </div>
                )}
              </ResizablePanel>

              {/* No drag handle: the Desktop / Tablet / Mobile toggles size the
                  frame through the panel's imperative resize(). */}
              <ResizablePanel defaultSize={100 - currentSize} minSize={0} />
            </ResizablePanelGroup>
          </div>
        ) : (
          <div className="relative">
            {code ? (
              <SyntaxHighlighter
                code={code}
                language="tsx"
                filename={`${componentName}.tsx`}
                files={files}
                // Pro code is never offered as a file, only free items.
                downloadable={accessTier === "free"}
                withMeta={true}
              />
            ) : (
              <ComingSoonNotice
                componentName={componentName}
                accessTier={accessTier}
                title="Code coming soon"
                hint="We're packaging this block — the code will be posted here soon."
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface ComingSoonNoticeProps {
  title: string;
  hint?: string;
  componentName?: string;
  accessTier?: AccessTier;
}

function ComingSoonNotice({
  title,
  hint,
  componentName,
  accessTier = "free",
}: ComingSoonNoticeProps) {
  const isLocked = accessTier === "pro";
  const filename = componentName ? `${componentName.toLowerCase()}.tsx` : null;

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-muted">
      <div className="flex h-10 items-center gap-2 border-b border-border/60 px-4">
        <div className="flex gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        </div>
        {filename && (
          <span className="ml-1 text-xs font-medium text-muted-foreground">
            {filename}
          </span>
        )}
        {isLocked && (
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3.5" />
            Pro
          </span>
        )}
      </div>

      <div className="relative flex min-h-[360px] flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-60"
          style={{ background: "var(--d2-flash-gradient)" }}
        />
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/80 ring-1 ring-border">
          <ComingSoonSpinner />
        </div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        {hint && (
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

function AccessTierTag({ tier }: { tier: AccessTier }) {
  const isPro = tier === "pro";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold",
        isPro
          ? "bg-amber-500/15 text-amber-600 ring-1 ring-inset ring-amber-500/30 dark:text-amber-400"
          : "bg-emerald-500/15 text-emerald-600 ring-1 ring-inset ring-emerald-500/30 dark:text-emerald-400"
      )}
    >
      {isPro ? "Pro" : "Free"}
    </span>
  );
}

