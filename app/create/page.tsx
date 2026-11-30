import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FlowHeader } from "@/components/generate/flow-header";
import { LayoutThumb } from "@/components/generate/layout-thumb";
import { cn } from "@/lib/utils";
import type { ContentSource } from "@/lib/store/generation-store";

const DOT_GRID = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Ccircle cx='1' cy='1' r='1' fill='%23262626'/%3E%3C/svg%3E")`,
};

const spread =
  "absolute shadow-lg shadow-black/50 transition-[translate,rotate] duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

// Each line lights up a little after the one above it on hover.
const DOC_LINES = [
  "w-full group-hover:delay-0",
  "w-4/5 group-hover:delay-[50ms]",
  "w-11/12 group-hover:delay-[100ms]",
  "w-3/5 group-hover:delay-[150ms]",
  "w-4/5 group-hover:delay-[200ms]",
  "w-2/3 group-hover:delay-[250ms]",
];

export default function CreatePage() {
  return (
    <div className="min-h-screen pb-20 text-foreground">
      <FlowHeader step={0} title="New presentation" backHref="/library" />

      <div className="mx-auto mt-8 grid max-w-5xl gap-4 px-6 md:grid-cols-2">
        <MethodCard
          type="prompt"
          title="Start from a prompt"
          description="Describe a topic. Glyph writes the rest."
        >
          <div className="flex w-full max-w-sm flex-col items-center gap-5">
            <div className="w-full truncate rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 transition-colors duration-200 group-hover:border-neutral-700">
              A business deck for my company Yozo
              <span className="ml-0.5 inline-block h-3 w-px translate-y-0.5 bg-neutral-400 motion-safe:animate-pulse" />
            </div>
            <div className="relative h-20 w-full">
              <LayoutThumb
                layout="title"
                className={cn(
                  spread,
                  "top-1 left-1/2 w-28 -translate-x-[62%] translate-y-1 -rotate-6 group-hover:-translate-x-[calc(150%+0.5rem)] group-hover:translate-y-0 group-hover:rotate-0"
                )}
              />
              <LayoutThumb
                layout="image-text-split"
                className={cn(
                  spread,
                  "top-1 left-1/2 w-28 -translate-x-[38%] translate-y-1 rotate-6 group-hover:translate-x-[calc(50%+0.5rem)] group-hover:translate-y-0 group-hover:rotate-0 group-hover:delay-[40ms]"
                )}
              />
              <LayoutThumb
                layout="stat-showcase"
                className={cn(
                  spread,
                  "top-1 left-1/2 z-10 w-28 -translate-x-1/2"
                )}
              />
            </div>
          </div>
        </MethodCard>

        <MethodCard
          type="text"
          title="Start from text"
          description="Paste notes or a draft. Glyph turns it into slides."
        >
          <div className="flex w-full max-w-xs items-center gap-4">
            <div className="flex-1 space-y-2 rounded-lg border border-neutral-800 bg-neutral-950 p-3.5 transition-colors duration-200 group-hover:border-neutral-700">
              {DOC_LINES.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1 rounded-full bg-neutral-800 transition-colors duration-300 group-hover:bg-neutral-500",
                    line
                  )}
                />
              ))}
            </div>
            <ArrowRight className="size-4 shrink-0 text-neutral-600 transition-[color,translate] duration-200 group-hover:translate-x-0.5 group-hover:text-neutral-400" />
            <div className="relative h-52 w-28 shrink-0">
              <LayoutThumb
                layout="two-column"
                className={cn(
                  spread,
                  "inset-x-0 top-1/2 -translate-y-[62%] translate-x-1.5 rotate-3 group-hover:-translate-y-[calc(150%+0.5rem)] group-hover:translate-x-0 group-hover:rotate-0 group-hover:delay-[150ms]"
                )}
              />
              <LayoutThumb
                layout="header-three-cards"
                className={cn(
                  spread,
                  "inset-x-0 top-1/2 -translate-y-[38%] -translate-x-1.5 -rotate-3 group-hover:translate-y-[calc(50%+0.5rem)] group-hover:translate-x-0 group-hover:rotate-0 group-hover:delay-[190ms]"
                )}
              />
              <LayoutThumb
                layout="main-pointer"
                className={cn(
                  spread,
                  "inset-x-0 top-1/2 z-10 -translate-y-1/2"
                )}
              />
            </div>
          </div>
        </MethodCard>
      </div>
    </div>
  );
}

function MethodCard({
  type,
  title,
  description,
  children,
}: {
  type: ContentSource;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={{ pathname: "/create/generate", query: { type } }}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-800/60 bg-neutral-900/30 transition-[border-color,background-color,scale] duration-200 hover:border-neutral-700 hover:bg-neutral-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 active:scale-[0.99]"
    >
      <div
        className="flex h-64 items-center justify-center border-b border-neutral-800/60 px-8"
        style={DOT_GRID}
      >
        {children}
      </div>
      <div className="flex items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <h2 className="font-medium">{title}</h2>
          <p className="mt-1 text-sm text-neutral-500">{description}</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-neutral-500 transition-[color,translate] duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>
    </Link>
  );
}
