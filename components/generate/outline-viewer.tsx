"use client";
import { useState, useEffect } from "react";
import { Reorder, useDragControls } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  GripVertical,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useGenerationStore } from "@/lib/store/generation-store";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { baseLayouts, imageLayouts } from "@/lib/registry/layout";
import { cn } from "@/lib/utils";
import { FLOW_TITLE_ID, FlowHeader } from "./flow-header";
import { LayoutThumb } from "./layout-thumb";

interface Slide {
  slideHeading: string;
  layoutType: string;
  pointers: string[];
}

type DraftSlide = Slide & { id: number };

const SESSION_SECONDS = 240;

const LAYOUTS = [...baseLayouts, ...imageLayouts];

let nextSlideId = 0;
const withId = (slide: Slide): DraftSlide => ({ ...slide, id: nextSlideId++ });

const layoutLabel = (layout: string) => {
  const label = layout.replace(/-/g, " ");
  return label[0].toUpperCase() + label.slice(1);
};

const formatTime = (secs: number) =>
  `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

const slideNumber = (index: number) => String(index + 1).padStart(2, "0");

const focusField = (selector: string) =>
  requestAnimationFrame(() =>
    document.querySelector<HTMLTextAreaElement>(selector)?.focus()
  );

const hoverReveal =
  "transition-[opacity,color] [@media(hover:hover)]:opacity-0 focus-visible:opacity-100";

const inlineField =
  "-mx-2 rounded-md bg-transparent px-2 py-1 outline-none transition-colors hover:bg-neutral-800/40 focus:bg-neutral-800/60";

const panel =
  "divide-y divide-neutral-800/60 rounded-xl border border-neutral-800/60 bg-neutral-900/20";

const row =
  "grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-4 px-4 py-5 sm:grid-cols-[1.75rem_minmax(0,1fr)_9rem] sm:gap-x-5 sm:px-5";

const pulse =
  "animate-pulse rounded bg-neutral-800/70 motion-reduce:animate-none";

export function OutlineViewer({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const result = useGenerationStore((s) => s.result);
  const slidesCount = useGenerationStore((s) => s.slidesCount);
  const imagePreference = useGenerationStore((s) => s.imagePreference);
  const setImagePreference = useGenerationStore((s) => s.setImagePreference);
  const prepareForLLM = useGenerationStore((s) => s.prepareForLLM);
  const [localSlides, setLocalSlides] = useState<DraftSlide[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (result) return;
    setElapsed(0);
    const id = window.setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [result]);

  useEffect(() => {
    if (!result) return;
    setSecondsLeft(SESSION_SECONDS);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result]);

  useEffect(() => {
    if (result && Array.isArray(result)) {
      setLocalSlides(result.map(withId));
    }
  }, [result]);

  const imageCount = localSlides.reduce((total, slide) => {
    if (slide.layoutType === "two-media-paragraph") return total + 2;
    if (imageLayouts.includes(slide.layoutType)) return total + 1;
    return total;
  }, 0);

  const updateSlide = (
    id: number,
    update: (slide: DraftSlide) => DraftSlide
  ) => {
    setLocalSlides((prev) =>
      prev.map((slide) => (slide.id === id ? update(slide) : slide))
    );
  };

  const moveSlide = (id: number, offset: number) => {
    setLocalSlides((prev) => {
      const from = prev.findIndex((slide) => slide.id === id);
      const to = from + offset;
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const addSlide = () => {
    const slide = withId({
      slideHeading: "",
      layoutType: "main-pointer",
      pointers: [""],
    });
    setLocalSlides((prev) => [...prev, slide]);
    focusField(`[data-heading="${slide.id}"]`);
  };

  const handleCreatePresentation = () => {
    useGenerationStore.getState().setResult(
      localSlides.map(({ slideHeading, layoutType, pointers }) => ({
        slideHeading,
        layoutType,
        pointers: pointers.filter((pointer) => pointer.trim()),
      }))
    );
    const { id, ticket } = useGenerationStore.getState();
    prepareForLLM();
    router.push(`/docs/${id}?ticket=${ticket}`);
  };

  if (!result) {
    return (
      <div className="min-h-screen pb-20 text-foreground">
        <FlowHeader
          step={1}
          title="Writing your outline"
          onBack={onBack}
          className="max-w-4xl"
          aside={
            <span className="font-mono text-sm tabular-nums text-neutral-500">
              {formatTime(elapsed)}
            </span>
          }
        />
        <div className="mx-auto mt-8 max-w-4xl px-6">
          <ol
            aria-busy="true"
            aria-labelledby={FLOW_TITLE_ID}
            className={panel}
          >
            {Array.from({ length: slidesCount }).map((_, index) => {
              const delay = { animationDelay: `${index * 120}ms` };
              return (
                <li key={index} className={row}>
                  <span className="pt-1 text-center font-mono text-xs tabular-nums text-neutral-700">
                    {slideNumber(index)}
                  </span>
                  <div className="space-y-3 pt-1.5">
                    <div className={cn(pulse, "h-5 w-2/5")} style={delay} />
                    <div
                      className={cn(pulse, "h-3 w-3/4 bg-neutral-800/40")}
                      style={delay}
                    />
                    <div
                      className={cn(pulse, "h-3 w-3/5 bg-neutral-800/40")}
                      style={delay}
                    />
                  </div>
                  <div
                    className={cn(
                      pulse,
                      "col-start-2 aspect-video w-24 rounded-md bg-neutral-800/40 sm:col-start-3 sm:w-full"
                    )}
                    style={delay}
                  />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  const expired = secondsLeft === 0;
  const urgent = secondsLeft <= 60;

  return (
    <div className="min-h-screen pb-36 text-foreground">
      <FlowHeader
        step={1}
        title="Review your outline"
        onBack={onBack}
        className="max-w-4xl"
      />

      <div className="mx-auto mt-8 max-w-4xl px-6">
        <Reorder.Group
          as="ol"
          axis="y"
          values={localSlides.map((slide) => slide.id)}
          onReorder={(ids: number[]) =>
            setLocalSlides((prev) =>
              ids.map((id) => prev.find((slide) => slide.id === id)!)
            )
          }
          className={panel}
        >
          {localSlides.map((slide, index) => (
            <SlideRow
              key={slide.id}
              slide={slide}
              index={index}
              total={localSlides.length}
              onChange={(update) => updateSlide(slide.id, update)}
              onMove={(offset) => moveSlide(slide.id, offset)}
              onDelete={() =>
                setLocalSlides((prev) => prev.filter((s) => s.id !== slide.id))
              }
            />
          ))}
        </Reorder.Group>

        <button
          type="button"
          onClick={addSlide}
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-800 py-3.5 text-sm text-neutral-500 transition-colors hover:border-neutral-600 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
        >
          <Plus className="size-4" />
          Add slide
        </button>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 mx-auto max-w-4xl px-4 sm:px-6">
        <div className="pointer-events-auto relative flex flex-wrap items-center gap-x-4 gap-y-2 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 py-2 pr-2 pl-4 shadow-2xl shadow-black/50">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-neutral-800"
          >
            <span
              className={cn(
                "block h-full origin-left transition-[transform,background-color] duration-1000 ease-linear",
                urgent ? "bg-amber-400" : "bg-neutral-500"
              )}
              style={{ transform: `scaleX(${secondsLeft / SESSION_SECONDS})` }}
            />
          </span>

          <p className="text-sm text-neutral-400">
            <span className="text-foreground tabular-nums">
              {localSlides.length}
            </span>{" "}
            {localSlides.length === 1 ? "slide" : "slides"}
          </p>

          {imageCount > 0 && (
            <Select
              value={imagePreference}
              onValueChange={(value) =>
                setImagePreference(value as "ai" | "stock")
              }
            >
              <SelectTrigger
                aria-label="Image source"
                className="h-8 cursor-pointer rounded-lg border-neutral-800 bg-neutral-950 text-sm dark:bg-neutral-950 dark:hover:bg-neutral-800"
              >
                <span className="text-neutral-500 tabular-nums">
                  {imageCount} {imageCount === 1 ? "image" : "images"}
                </span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stock">Placeholder image</SelectItem>
                <SelectItem value="ai">AI-generated</SelectItem>
              </SelectContent>
            </Select>
          )}

          <div className="ml-auto flex items-center gap-3">
            <span
              role="timer"
              aria-label={
                expired ? "Session expired" : `${formatTime(secondsLeft)} left`
              }
              title="Time left to create this deck"
              className={cn(
                "font-mono text-sm tabular-nums transition-colors",
                expired
                  ? "text-red-400"
                  : urgent
                    ? "text-amber-400"
                    : "text-neutral-500"
              )}
            >
              {expired ? "Expired" : formatTime(secondsLeft)}
            </span>
            {expired ? (
              <Button
                onClick={onBack}
                variant="secondary"
                className="h-9 cursor-pointer rounded-lg active:scale-[0.97]"
              >
                <RotateCcw className="size-4" />
                Start again
              </Button>
            ) : (
              <Button
                onClick={handleCreatePresentation}
                className="h-9 cursor-pointer rounded-lg active:scale-[0.97]"
              >
                Create presentation
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SlideRow({
  slide,
  index,
  total,
  onChange,
  onMove,
  onDelete,
}: {
  slide: DraftSlide;
  index: number;
  total: number;
  onChange: (update: (slide: DraftSlide) => DraftSlide) => void;
  onMove: (offset: number) => void;
  onDelete: () => void;
}) {
  const dragControls = useDragControls();
  const label = `Slide ${index + 1}`;
  const pointSelector = (i: number) => `[data-point="${slide.id}-${i}"]`;

  const setPointers = (update: (pointers: string[]) => string[]) =>
    onChange((s) => ({ ...s, pointers: update(s.pointers) }));

  return (
    <Reorder.Item
      as="li"
      value={slide.id}
      dragListener={false}
      dragControls={dragControls}
      whileDrag={{
        backgroundColor: "#171717",
        boxShadow: "0 16px 40px rgb(0 0 0 / 0.55)",
      }}
      transition={{ duration: 0.15 }}
      style={{ transitionDelay: `${Math.min(index, 10) * 30}ms` }}
      className={cn(
        row,
        "group/slide relative bg-neutral-950 transition-[opacity,translate] duration-300 ease-out first:rounded-t-xl last:rounded-b-xl starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
      )}
    >
      <div className="flex flex-col items-center gap-1.5 pt-1.5">
        <span className="font-mono text-xs tabular-nums text-neutral-500">
          {slideNumber(index)}
        </span>
        {total > 1 && (
          <button
            type="button"
            aria-label={`Move ${label}. Use arrow keys to reorder.`}
            onPointerDown={(e) => dragControls.start(e)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                onMove(e.key === "ArrowUp" ? -1 : 1);
              }
            }}
            className={cn(
              hoverReveal,
              "flex h-7 w-6 cursor-grab touch-none items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-800/60 hover:text-neutral-300 group-hover/slide:opacity-100 active:cursor-grabbing"
            )}
          >
            <GripVertical className="size-4" />
          </button>
        )}
        {total > 1 && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${label}`}
            className={cn(
              hoverReveal,
              "flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-600 hover:bg-red-500/10 hover:text-red-400 group-hover/slide:opacity-100"
            )}
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>

      <div className="min-w-0">
        <textarea
          rows={1}
          data-heading={slide.id}
          aria-label={`${label} heading`}
          value={slide.slideHeading}
          onChange={(e) =>
            onChange((s) => ({ ...s, slideHeading: e.target.value }))
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              focusField(pointSelector(0));
            }
          }}
          placeholder="Slide heading"
          className={cn(
            inlineField,
            "field-sizing-content block w-full resize-none text-base font-medium leading-snug text-foreground placeholder:text-neutral-600"
          )}
        />

        <ul className="mt-2 space-y-1">
          {slide.pointers.map((pointer, pointerIdx) => (
            <li
              key={pointerIdx}
              className="group/pointer flex items-start gap-2.5"
            >
              <span
                aria-hidden
                className="mt-[0.6rem] size-1 shrink-0 rounded-full bg-neutral-600"
              />
              <textarea
                rows={1}
                data-point={`${slide.id}-${pointerIdx}`}
                value={pointer}
                aria-label={`${label}, point ${pointerIdx + 1}`}
                onChange={(e) =>
                  setPointers((pointers) =>
                    pointers.map((p, i) =>
                      i === pointerIdx ? e.target.value : p
                    )
                  )
                }
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    setPointers((pointers) => [
                      ...pointers.slice(0, pointerIdx + 1),
                      "",
                      ...pointers.slice(pointerIdx + 1),
                    ]);
                    focusField(pointSelector(pointerIdx + 1));
                  }
                  if (
                    e.key === "Backspace" &&
                    !pointer &&
                    slide.pointers.length > 1
                  ) {
                    e.preventDefault();
                    setPointers((pointers) =>
                      pointers.filter((_, i) => i !== pointerIdx)
                    );
                    focusField(pointSelector(Math.max(pointerIdx - 1, 0)));
                  }
                }}
                placeholder="Add a point"
                className={cn(
                  inlineField,
                  "field-sizing-content min-w-0 flex-1 resize-none py-0.5 text-sm leading-relaxed text-neutral-300 placeholder:text-neutral-600 focus:text-foreground"
                )}
              />
              {slide.pointers.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setPointers((pointers) =>
                      pointers.filter((_, i) => i !== pointerIdx)
                    )
                  }
                  aria-label={`Remove point ${pointerIdx + 1}`}
                  className={cn(
                    hoverReveal,
                    "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:text-red-400 group-hover/pointer:opacity-100"
                  )}
                >
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => {
            setPointers((pointers) => [...pointers, ""]);
            focusField(pointSelector(slide.pointers.length));
          }}
          className={cn(
            hoverReveal,
            "mt-1 -ml-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs text-neutral-500 hover:bg-neutral-800/40 hover:text-foreground group-hover/slide:opacity-100 group-focus-within/slide:opacity-100"
          )}
        >
          <Plus className="size-3.5" />
          Add point
        </button>
      </div>

      <Select
        value={slide.layoutType}
        onValueChange={(value) =>
          onChange((s) => ({ ...s, layoutType: value }))
        }
      >
        <SelectTrigger
          aria-label={`${label} layout: ${layoutLabel(slide.layoutType)}`}
          className="group/layout col-start-2 h-auto w-full cursor-pointer flex-row items-center justify-start gap-3 self-start border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent sm:col-start-3 sm:flex-col sm:items-stretch sm:gap-2 [&>svg]:hidden"
        >
          <LayoutThumb
            layout={slide.layoutType}
            className="w-24 shrink-0 transition-colors group-hover/layout:border-neutral-600 group-focus-visible/layout:border-neutral-400 group-data-[state=open]/layout:border-neutral-400 sm:w-full"
          />
          <span className="flex items-center justify-between gap-1 text-xs text-neutral-500 transition-colors group-hover/layout:text-neutral-200">
            {layoutLabel(slide.layoutType)}
            <ChevronDown className="size-3.5" />
          </span>
        </SelectTrigger>
        <SelectContent className="max-h-80">
          {LAYOUTS.map((layout) => (
            <SelectItem
              key={layout}
              value={layout}
              className="cursor-pointer py-2"
            >
              <LayoutThumb layout={layout} className="w-14" />
              {layoutLabel(layout)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Reorder.Item>
  );
}
