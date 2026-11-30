//gotta make the repair work
import { streamObject } from "ai";
import { z } from "zod";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { DEFAULT_TEXT_MODEL, ERROR_MESSAGES } from "@/lib/const";
import { SYSTEM_PROMPT } from "@/lib/config/prompt";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

import { buildPresentationSchemaFromOutline } from "@/lib/config/widget-schemas";
import { incrementUserCache } from "@/lib/functions/userCache";

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const openrouterApiKey = req.headers.get("x-openrouter-api-key");
  const userId = session?.user?.id;
  const isGuestMode = !userId;

  if (!session && !isGuestMode) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!openrouterApiKey) {
    return Response.json(
      { error: "MISSING_API_KEY", message: ERROR_MESSAGES.MISSING_API_KEY },
      { status: 401 }
    );
  }

  const userText = await req.json();
  const { processedOutline } = userText;

  const outlineObj =
    typeof processedOutline === "string"
      ? JSON.parse(processedOutline)
      : processedOutline;
  const slides = outlineObj?.slides ?? outlineObj;

  console.log("=== SLIDES ===");
  const pptSchema = buildPresentationSchemaFromOutline(slides);
  console.log("=== SYSTEM PROMPT ===");
  console.log(SYSTEM_PROMPT);
  console.log("=== USER PROMPT (processedOutline) ===");
  console.log(JSON.stringify(processedOutline, null, 2));
  console.log("=== END ===");

  const textModel =
    req.headers.get("x-openrouter-model") || DEFAULT_TEXT_MODEL;

  const provider = createOpenRouter({ apiKey: openrouterApiKey });

  const result = streamObject({
    model: provider(textModel, { reasoning: { effort: "low" } }),
    providerOptions: {
      openrouter: { response_format: { type: "json_object" } },
    },
    maxOutputTokens: 32000,
    system: SYSTEM_PROMPT,
    prompt: JSON.stringify(processedOutline),
    schema: z.object({ slides: pptSchema }),

    experimental_repairText: async ({ text, error }) => {
      console.log("Repairing text due to:", error);

      try {
        let repaired = text
          .replace(/,\s*}/g, "}")
          .replace(/,\s*]/g, "]")
          .replace(/[\u0000-\u001F]+/g, "");

        let parsed = JSON.parse(repaired);

        console.log(parsed);
        if (Array.isArray(parsed)) parsed = { slides: parsed };

        console.log(parsed);
        return JSON.stringify(parsed);
      } catch {
        return null;
      }
    },
  });

  result.object
    .then((finalObject) => {
      console.log("Final object:", finalObject);
    })
    .catch((err) => {
      console.error("generate-ppt failed:", err?.message || err);
    });

  if (!isGuestMode && session) {
    await incrementUserCache(userId, "pptCount", 1);
  }
  return result.toTextStreamResponse();
}
