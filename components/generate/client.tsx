"use client";
import {
  ContentSource,
  useGenerationStore,
} from "@/lib/store/generation-store";
import { useApiConfigStore } from "@/lib/store/guest-mode-store";
import { PresentationOptions } from "./options";
import { PromptExamples, PromptInput } from "./prompt";
import { Text } from "./text";
import { OutlineViewer } from "./outline-viewer";
import { FlowHeader } from "./flow-header";
import { useEffect, useState } from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createOutlineSchema } from "@/lib/config/schema";
import { DEFAULT_TEXT_MODEL, ERROR_MESSAGES } from "@/lib/const";

type ApiError = Error & { code?: string; status?: number };

const COMPONENTS: Record<ContentSource, React.FC> = {
  text: Text,
  prompt: PromptInput,
};

const COPY = {
  prompt: {
    title: "What's your deck about?",
    empty: "Describe your presentation first",
  },
  text: {
    title: "Paste your content",
    empty: "Paste some content first",
  },
};

export function GenerateClient({ type }: { type: ContentSource }) {
  const router = useRouter();
  const setGenerateType = useGenerationStore((s) => s.setGenerateType);
  const setResult = useGenerationStore((s) => s.setResult);
  const setId = useGenerationStore((s) => s.setId);
  const setTicket = useGenerationStore((s) => s.setTicket);
  const [screen, setScreen] = useState<"form" | "result">("form");
  const [mount, setMounted] = useState(false);

  const apiResponseSchema = z.object({
    slidesOutline: z.array(createOutlineSchema(true)),
    presentationId: z.string(),
    transactionId: z.string().optional(),
    ticket: z.string(),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setGenerateType(type);
  }, [type, setGenerateType]);

  const config = useApiConfigStore((s) => s.config);

  const { submit, stop } = useObject({
    api: "/api/generate-outline",
    schema: apiResponseSchema,

    fetch: async (url, options) => {
      const headers = new Headers(options?.headers);

      if (config.openrouterApiKey) {
        headers.set("x-openrouter-api-key", config.openrouterApiKey);
        headers.set(
          "x-openrouter-model",
          config.openrouterModel || DEFAULT_TEXT_MODEL
        );
      }

      if (config.replicateApiKey) {
        headers.set("x-replicate-api-key", config.replicateApiKey);
        headers.set(
          "x-replicate-model",
          config.replicateModel || "google/nano-banana-2"
        );
      }

      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const data = await response.json();
        console.log(data);
        const error: ApiError = new Error(data.message || "Request failed");
        error.code = data.error;
        error.status = response.status;
        throw error;
      }

      return response;
    },

    onFinish: async (event) => {
      if (!event.object?.slidesOutline || !event.object?.presentationId) {
        toast.error("No slides generated. Please try again.");
        setScreen("form");
        return;
      }
      setResult(event.object.slidesOutline);
      const id = `ai-${event.object.presentationId}`;
      setId(id);
      setTicket(event.object.ticket);

      window.history.replaceState(
        null,
        "",
        `/create/generate/${id}?type=${type}`
      );
    },

    onError: (rawError) => {
      const error = rawError as ApiError;
      const message =
        (error.code && ERROR_MESSAGES[error.code]) ||
        error.message ||
        ERROR_MESSAGES.UNKNOWN_ERROR;

      if (error.code === "UNAUTHORIZED") {
        toast.error("Authentication required. Redirecting...");
        setTimeout(() => {
          router.replace("/?login=true");
        }, 1000);
        return;
      }

      if (
        error.code === "INVALID_API_KEY" ||
        error.code === "MISSING_API_KEY"
      ) {
        toast.error(message, {
          duration: 5000,
          action: {
            label: "Open Settings",
            onClick: () => {
              console.log("i was cliekd mate");
            },
          },
        });

        router.replace("/create?config=true");

        setScreen("form");
        return;
      }

      if (error.code && error.code.includes("INSUFFICIENT")) {
        toast.error(error.message);
        setScreen("form");
        return;
      }

      toast.error(message);
      setScreen("form");
    },
  });

  const Component = COMPONENTS[type];

  const handleClick = () => {
    const { userInstruction, slidesCount, tone, writeStyle } =
      useGenerationStore.getState();

    if (!userInstruction.trim()) {
      toast.error(COPY[type].empty);
      return;
    }
    setResult(null);
    setId("");
    setTicket("");
    setScreen("result");
    submit({
      instructions: userInstruction,
      slidesNo: slidesCount,
      type,
      style: type === "text" ? writeStyle : undefined,
      tone,
      messages: [],
    });
  };

  const backToForm = () => {
    stop();
    setResult(null);
    setScreen("form");
    window.history.replaceState(null, "", `/create/generate?type=${type}`);
  };

  if (!mount) return null;
  if (screen === "result") return <OutlineViewer onBack={backToForm} />;

  return (
    <div className="min-h-screen pb-20 text-foreground">
      <FlowHeader
        step={0}
        title={COPY[type].title}
        backHref="/create"
        className="max-w-3xl"
      />
      <div className="mx-auto mt-8 max-w-3xl space-y-4 px-6">
        <div
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleClick();
          }}
          className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/30 transition-colors focus-within:border-neutral-600"
        >
          <Component />
          <PresentationOptions type={type} handleClick={handleClick} />
        </div>
        {type === "prompt" && <PromptExamples />}
      </div>
    </div>
  );
}
