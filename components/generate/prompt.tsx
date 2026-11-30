"use client";
import { useGenerationStore } from "@/lib/store/generation-store";
import { FLOW_TITLE_ID } from "./flow-header";

const EXAMPLES = [
  "Why sleep matters",
  "A business deck for my company Yozo",
  "How vaping harms your lungs",
  "A personal presentation about Charlie",
];

export function PromptInput() {
  const userInstruction = useGenerationStore((s) => s.userInstruction);
  const setUserInstruction = useGenerationStore((s) => s.setUserInstruction);

  return (
    <textarea
      autoFocus
      aria-labelledby={FLOW_TITLE_ID}
      value={userInstruction}
      onChange={(e) => setUserInstruction(e.target.value)}
      placeholder="Topic, audience, key points"
      className="field-sizing-content block min-h-36 max-h-96 w-full resize-none bg-transparent p-5 text-lg leading-relaxed text-foreground outline-none placeholder:text-neutral-500"
    />
  );
}

export function PromptExamples() {
  const setUserInstruction = useGenerationStore((s) => s.setUserInstruction);

  return (
    <div className="flex flex-wrap gap-2">
      {EXAMPLES.map((example) => (
        <button
          key={example}
          type="button"
          onClick={() => setUserInstruction(example)}
          className="cursor-pointer rounded-full border border-neutral-800 bg-neutral-900/40 px-3.5 py-1.5 text-sm text-neutral-400 transition-colors hover:border-neutral-700 hover:text-foreground active:scale-[0.97]"
        >
          {example}
        </button>
      ))}
    </div>
  );
}
