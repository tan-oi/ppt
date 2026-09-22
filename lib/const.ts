export const presetColors = [
  // Essentials (most commonly used)
  "#000000",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#6b7280",

  "#8b0000", // Newspaper Riot
  "#7b9fd9", // Boardroom Blue
  "#d4905f", // Executive Charcoal
  "#e6c068", // Hollywood Glamour
  "#b8d96d", // Aurora Tech
  "#5affc5", // Terminal Neon
  "#ff1a8c", // Neon Grid
  "#d1d1d1", // Whitespace Pro
  "#c1532f", // Gourmet Fire
  "#87b556", // Fresh Harvest
  "#ffb347", // Champion Energy
  "#66d97a", // Midnight Athlete
  "#c89948", // Wall Street Gold
  "#8b5cf6", // Crypto Midnight
  "#d946c7", // Velvet Night
  "#ff006e", // Neon Nights

  // Secondary/accent colors from themes
  "#ff4500",
  "#2f4f4f", // Newspaper Riot
  "#5a7aa8", // Boardroom Blue
  "#1a1a1a", // Executive Charcoal
  "#d4a574", // Hollywood Glamour
  "#a8e05f", // Aurora Tech
  "#00ff9f", // Terminal Neon
  "#5dc4ff", // Neon Grid
  "#cccccc", // Whitespace Pro
  "#b84520", // Gourmet Fire
  "#7cb342", // Fresh Harvest
  "#ffa726", // Champion Energy
  "#d4a862", // Wall Street Gold
  "#9575f6", // Crypto Midnight
];

export const GOOGLE_MODELS = [
  { value: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
  { value: "gemini-3.7-flash", label: "Gemini 3.7 Flash" },
  { value: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
  { value: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", recommended: true },
  { value: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite" },
];

export const REPLICATE_MODELS = [
  { value: "google/nano-banana-2", label: "Nano Banana 2", recommended: true },
  { value: "google/nano-banana-2-lite", label: "Nano Banana 2 Lite" },
  { value: "google/nano-banana-pro", label: "Nano Banana Pro" },
  { value: "black-forest-labs/flux-2-pro", label: "Flux 2 Pro" },
  { value: "black-forest-labs/flux-2-dev", label: "Flux 2 Dev" },
  { value: "bytedance/seedream-4", label: "Seedream 4" },
  { value: "bytedance/seedream-4.5", label: "Seedream 4.5" },
  { value: "openai/gpt-image-1.5", label: "GPT Image 1.5" },
];

export const ERROR_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: "You need to be logged in to do this.",
  VALIDATION_ERROR: "Please check your inputs and try again.",
  INSUFFICIENT_CREDITS:
    "You don't have enough credits to generate this presentation.",
  AI_GENERATION_ERROR:
    "The AI couldn't generate slides. Try different instructions.",
  UNKNOWN_ERROR: "Something went wrong. Please try again.",
  INSUFFICIENT_ALLOWANCE: "You've exhausted your limit",
  INVALID_API_KEY:
    "Invalid API key. Please check your Google API key in settings and try again.",
};
