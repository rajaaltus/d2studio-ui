"use client";

import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, MessageSquareText } from "lucide-react";
import { AiToolIcon } from "@/components/icons/ai-tool-icons";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/utils";
import {
  PROMPT_TOOLS,
  blockPrompt,
  type PromptFile,
  type PromptInfo,
  type PromptTool,
} from "@/lib/block-prompt";

/**
 * Copies the block as a full prompt, worded for the tool it will be pasted
 * into. Icon only below xl, where the longest block name needs the room.
 */
export function CopyPromptMenu({ info, files }: { info: PromptInfo; files: PromptFile[] }) {
  const [copied, setCopied] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async (tool: PromptTool, label: string) => {
    try {
      await copyText(blockPrompt(info, files, tool));
      setCopied(label);
      track("copy_prompt", { block: info.name, tool });
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <>
      {/* Not modal: a modal menu locks scrolling, which shifts the page. */}
      <Menu.Root modal={false}>
        <Menu.Trigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground"
            aria-label="Copy prompt"
            title="Copy a full prompt for your AI tool"
          >
            <span className="t-icon-swap" data-state={copied ? "b" : "a"} aria-hidden>
              <MessageSquareText className="t-icon size-3.5" data-icon="a" />
              <Check className="t-icon size-3.5 text-green-500" data-icon="b" />
            </span>
            <span className="hidden xl:inline">Copy prompt</span>
            <ChevronDown aria-hidden className="size-3 opacity-60" />
          </Button>
        </Menu.Trigger>
        {/* The primitive, not the shadcn wrapper: the wrapper's own keyframes
            would fight `.t-dropdown` over the same properties. */}
        <Menu.Portal>
          <Menu.Content
            align="end"
            // The toolbar ends 6px below the button; this leaves 8px under it.
            sideOffset={14}
            // Concentric corners: 10px outside, less the 1px border and 4px
            // padding, leaves 5px on the items.
            className="t-dropdown z-50 min-w-44 rounded-[10px] border bg-popover p-1 text-popover-foreground shadow-md [--dropdown-blur:2px]"
          >
            <Menu.Label className="px-2 pt-1.5 pb-1 text-[11px] font-medium text-muted-foreground">
              Copy prompt for
            </Menu.Label>
            {PROMPT_TOOLS.map(({ id, label }) => (
              <Menu.Item
                key={id}
                onSelect={() => copy(id, label)}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-xs outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:py-2.5"
              >
                <AiToolIcon tool={id} className="size-3.5 shrink-0" />
                {label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <span className="sr-only" aria-live="polite">
        {copied ? `Prompt for ${copied} copied` : ""}
      </span>
    </>
  );
}
