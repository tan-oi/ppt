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

export const DEFAULT_TEXT_MODEL = "deepseek/deepseek-v4.1-flash";

export const TEXT_MODELS = [
  { value: "deepseek/deepseek-v4.1-flash", label: "DeepSeek V4.1 Flash", recommended: true },
  { value: "openai/gpt-6-luna", label: "GPT-6 Luna" },
  { value: "anthropic/claude-haiku-5.5", label: "Claude Haiku 5.5" },
  { value: "anthropic/claude-sonnet-5.5", label: "Claude Sonnet 5.5" },
  { value: "moonshotai/kimi-k3.1-pro", label: "Kimi K3.1 Pro" },
  { value: "nvidia/nemotron-3.5-super-vl:free", label: "Nemotron 3.5 Super (free)" },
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
  MISSING_API_KEY:
    "Add your OpenRouter API key in API settings to generate presentations.",
  INVALID_API_KEY:
    "Invalid API key. Please check your OpenRouter API key in settings and try again.",
  MODEL_OVERLOADED:
    "This model's providers are overloaded right now. This is on their side, not Glyph. Try again in a minute or pick another model in API settings.",
  RATE_LIMITED:
    "Your OpenRouter key hit a rate limit. Free models have tight daily limits. Wait a bit, or pick another model in API settings.",
  NO_CREDITS:
    "Your OpenRouter account is out of credits. Top up on openrouter.ai or pick a free model in API settings.",
};
