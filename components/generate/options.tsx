"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "../ui/button";
import {
  ContentSource,
  PresentationTone,
  useGenerationStore,
} from "@/lib/store/generation-store";

const MIN_SLIDES = 2;
const MAX_SLIDES = 15;

const TONES: { value: PresentationTone; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "creative", label: "Creative" },
  { value: "casual", label: "Casual" },
  { value: "academic", label: "Academic" },
  { value: "inspirational", label: "Inspirational" },
  { value: "minimalist", label: "Minimalist" },
];

const WRITE_STYLES = [
  { value: "preserve", label: "Keep my wording" },
  { value: "extend", label: "Expand my text" },
  { value: "base", label: "Use as a base" },
] as const;

const control =
  "h-9 rounded-lg border border-neutral-800 bg-neutral-900 text-sm text-foreground";

const selectTrigger = `${control} cursor-pointer dark:bg-neutral-900 dark:hover:bg-neutral-800`;

const stepButton =
  "flex size-9 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

export function PresentationOptions({
  type,
  handleClick,
}: {
  type: ContentSource;
  handleClick: () => void;
}) {
  const slidesCount = useGenerationStore((s) => s.slidesCount);
  const setSlidesCount = useGenerationStore((s) => s.setSlidesCount);
  const tone = useGenerationStore((s) => s.tone);
  const setTone = useGenerationStore((s) => s.setTone);
  const writeStyle = useGenerationStore((s) => s.writeStyle);
  const setWriteStyle = useGenerationStore((s) => s.setWriteStyle);
  const [shortcut, setShortcut] = useState("Ctrl ↵");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut("⌘ ↵");
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-neutral-800/70 p-3">
      <div className={`flex items-center ${control}`}>
        <button
          type="button"
          aria-label="Fewer slides"
          disabled={slidesCount <= MIN_SLIDES}
          onClick={() => setSlidesCount(slidesCount - 1)}
          className={stepButton}
        >
          <Minus className="size-3.5" />
        </button>
        <span className="min-w-16 text-center tabular-nums">
          {slidesCount} slides
        </span>
        <button
          type="button"
          aria-label="More slides"
          disabled={slidesCount >= MAX_SLIDES}
          onClick={() => setSlidesCount(slidesCount + 1)}
          className={stepButton}
        >
          <Plus className="size-3.5" />
        </button>
      </div>

      <Select
        value={tone}
        onValueChange={(value) => setTone(value as PresentationTone)}
      >
        <SelectTrigger className={selectTrigger}>
          <span className="text-neutral-500">Tone</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TONES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {type === "text" && (
        <Select
          value={writeStyle}
          onValueChange={(value) =>
            setWriteStyle(value as (typeof WRITE_STYLES)[number]["value"])
          }
        >
          <SelectTrigger
            aria-label="How to use your text"
            className={selectTrigger}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WRITE_STYLES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Button
        type="button"
        onClick={handleClick}
        className="h-9 w-full cursor-pointer rounded-lg active:scale-[0.97] sm:ml-auto sm:w-auto"
      >
        Generate outline
        <kbd className="hidden font-sans text-xs text-neutral-500 sm:inline">
          {shortcut}
        </kbd>
        <ArrowRight className="size-4 sm:hidden" />
      </Button>
    </div>
  );
}
