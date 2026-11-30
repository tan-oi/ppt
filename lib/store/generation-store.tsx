import { create } from "zustand";
import { LayoutRegistry } from "../registry/layout";
import { COMPONENT_PATH_CONVERSION } from "../core/widget-metadata";

export const COMPONENT_TO_TYPE: Record<string, string> = {
  HeadingWidget: "heading",
  ParagraphWidget: "paragraph",
  FeatureCardWidget: "card",
  QuoteCard: "quote",
  BasicCard: "card",
  ListCard: "paragraph",
  BaseChartRender: "chart",
  ImageWidget: "image",
};

interface Slide {
  slideHeading: string;
  layoutType: string;
  pointers: string[];
}

export const TYPE_TO_WIDGET: Record<string, string> = {
  heading: "heading",
  paragraph: "paragraph",
  card: "featureCard",
  quote: "quoteCard",
  chart: "barChart",
  image: "image",
};
type GenType = "prompt" | "text" | "link";
export type ContentSource = Exclude<GenType, "link">;
export type PresentationTone =
  | "professional"
  | "creative"
  | "casual"
  | "academic"
  | "inspirational"
  | "minimalist";

interface GenerationInterface {
  userInstruction: string;
  setUserInstruction: (data: string) => void;
  generateType: GenType;
  setGenerateType: (type: GenType) => void;
  slidesCount: number;
  setSlidesCount: (count: number) => void;
  result: Slide[] | null;
  setResult: (data: Slide[] | null) => void;
  writeStyle: "base" | "extend" | "preserve";
  setWriteStyle: (style: "base" | "extend" | "preserve") => void;
  tone: PresentationTone;

  setTone: (tone: PresentationTone) => void;
  id: null | string;
  setId: (id: string) => void;

  imagePreference: "ai" | "stock";
  setImagePreference: (pref: "ai" | "stock") => void;
  ticket: string | null;
  setTicket: (value: string) => void;
  processedOutline?: {
    slides: (Slide & {
      slots: Record<string, { type: string }>;
    })[];
    tone: PresentationTone;
  } | null;

  prepareForLLM: () => void;
}

export const useGenerationStore = create<GenerationInterface>((set, get) => ({
  id: null,
  setId: (id) =>
    set({
      id: id,
    }),
  writeStyle: "extend",

  setWriteStyle: (style) =>
    set({
      writeStyle: style,
    }),
  userInstruction: "",
  result: null,
  setResult: (data) =>
    set({
      result: data,
    }),
  setUserInstruction: (data) =>
    set({
      userInstruction: data,
    }),
  generateType: "prompt",
  setGenerateType: (type) =>
    set({
      generateType: type,
    }),
  tone: "professional",
  setTone: (tone) =>
    set({
      tone,
    }),
  imagePreference: "stock",
  setImagePreference: (pref) =>
    set({
      imagePreference: pref,
    }),
  ticket: null,
  setTicket: (value) =>
    set({
      ticket: value,
    }),
  slidesCount: 6,
  setSlidesCount: (count) =>
    set({
      slidesCount: count,
    }),

  processedOutline: null,
  prepareForLLM: () => {
    const outlines = get().result;
    if (!outlines) {
      set({ processedOutline: null });
      return;
    }

    const tone = get().tone;

    const processed = outlines?.map(
      (outline: {
        layoutType: string;
        slideHeading: string;
        pointers: any;
      }) => {
        const layout = LayoutRegistry[outline.layoutType];
        if (!layout) throw new Error(`Layout ${outline.layoutType} not found`);

        const slots: Record<string, { type: string }> = {};
        layout.slots.forEach((slot) => {
          const componentName =
            slot.defaultComponentPath || "@/components/widgets/paragraph";
          slots[slot.id] = {
            type:
              COMPONENT_PATH_CONVERSION[componentName].typeSet || "paragraph",
          };
        });

        return {
          slideHeading: outline.slideHeading,
          layoutType: outline.layoutType,
          pointers: outline.pointers,
          slots,
        };
      }
    );

    set({ processedOutline: { slides: processed, tone } });
  },
}));
