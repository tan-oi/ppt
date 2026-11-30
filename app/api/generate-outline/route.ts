import { auth } from "@/lib/auth";
import { buildPresentationPrompt } from "@/lib/config/prompt";
import { prisma } from "@/lib/prisma";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { DEFAULT_TEXT_MODEL, ERROR_MESSAGES } from "@/lib/const";
import { generateObject } from "ai";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { nanoid } from "nanoid";
import { createOutlineSchema, requestSchema } from "@/lib/config/schema";
import { redis } from "@/lib/rate-limit";
import { getGenerationRedisKey } from "@/lib/config/plan";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });

  const userId = session?.user?.id;

  const openrouterApiKey = req.headers.get("x-openrouter-api-key");

  const isGuestMode = !userId;

  if (!openrouterApiKey) {
    return NextResponse.json(
      { error: "MISSING_API_KEY", message: ERROR_MESSAGES.MISSING_API_KEY },
      { status: 401 }
    );
  }

  // if (!session && !isGuestMode) {
  //   return NextResponse.json(
  //     { error: "UNAUTHORIZED", message: "Login required or provide API key" },
  //     { status: 401 }
  //   );
  // }

  console.log("[outline] request", {
    mode: isGuestMode ? "guest" : "auth",
    userId: userId ?? null,
    hasApiKey: Boolean(openrouterApiKey),
    model: req.headers.get("x-openrouter-model"),
  });

  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message,
        },
        { status: 400 }
      );
    }
    const { slidesNo } = parsed.data;

    let maxImagesAllowed = 0;

    // if (!isGuestMode) {
    //   const planCheck = await requestValidation(userId, slidesNo);
    //   if (!planCheck.allowed) {
    //     return NextResponse.json(
    //       {
    //         error: planCheck.error,
    //         message: planCheck.message,
    //         upgrade: true,
    //       },
    //       {
    //         status: 402,
    //       }
    //     );
    //   }

    //   maxImagesAllowed = planCheck.maxImagesAllowed ?? 0;

    //   const requiredCredits = Number(process.env.PPT_REQUIRED_CREDITS);
    //   const isDeducted = await deductCredits({
    //     type: "ppt",
    //     amount: requiredCredits,
    //     userId: userId,
    //   });

    //   if (!isDeducted.ok) {
    //     return NextResponse.json(
    //       {
    //         error: isDeducted.error,
    //         message: "You've exhausted your credits to make presentations",
    //         upgrade: true,
    //       },
    //       {
    //         status: 402,
    //       }
    //     );
    //   }
    // }

    const { instructions, type, style, tone } = parsed.data;
    let slideObject;
    let startedAt = 0;

    try {
      const systemPrompt = buildPresentationPrompt({
        instructions,
        slidesNo,
        type,
        style,
        tone,
        maxImagesAllowed,
      });

      const outlineSchema = createOutlineSchema(maxImagesAllowed > 0);
      const textModel =
        req.headers.get("x-openrouter-model") || DEFAULT_TEXT_MODEL;

      const provider = createOpenRouter({ apiKey: openrouterApiKey });

      console.log("[outline] generating", {
        model: textModel,
        slidesNo,
        type,
        tone,
        style,
        systemPromptChars: systemPrompt.length,
      });
      startedAt = Date.now();

      const { object, finishReason, usage, warnings } = await generateObject({
        model: provider(textModel, { reasoning: { effort: "low" } }),
        output: "array",
        schema: outlineSchema,
        system: systemPrompt,
        prompt: `Generate all ${slidesNo} slides of the outline now.`,
      });

      console.log("[outline] done", {
        ms: Date.now() - startedAt,
        slides: object.length,
        finishReason,
        usage,
        warnings,
      });

      if (object.length !== slidesNo) {
        console.error("[outline] slide count mismatch", {
          requested: slidesNo,
          received: object.length,
        });
      }

      slideObject = object;
    } catch (err: any) {
      const errorMessage = err.message?.toLowerCase() || "";
      console.error("[outline] generation failed", {
        ms: startedAt ? Date.now() - startedAt : null,
        name: err.name,
        message: err.message,
        statusCode: err.statusCode ?? err.status,
        url: err.url,
        isRetryable: err.isRetryable,
        finishReason: err.finishReason,
        usage: err.usage,
        reason: err.reason,
        lastError: err.lastError?.message,
        cause: err.cause?.message ?? err.cause,
        responseBody: err.responseBody?.slice?.(0, 2000),
        text: err.text?.slice?.(0, 2000),
      });

      const providerError = err.lastError ?? err;
      const providerStatus = providerError.statusCode ?? providerError.status;

      if (providerStatus === 503) {
        return NextResponse.json(
          { error: "MODEL_OVERLOADED", message: providerError.message },
          { status: 503 }
        );
      }

      if (providerStatus === 402) {
        return NextResponse.json(
          { error: "NO_CREDITS", message: providerError.message },
          { status: 402 }
        );
      }

      if (providerStatus === 429) {
        return NextResponse.json(
          { error: "RATE_LIMITED", message: providerError.message },
          { status: 429 }
        );
      }

      const isAuthError =
        err.name === "AI_LoadAPIKeyError" ||
        err.status === 401 ||
        err.statusCode === 401 ||
        errorMessage.includes("unauthorized") ||
        errorMessage.includes("invalid api key") ||
        errorMessage.includes("authentication");

      // if (!isGuestMode) {
      //   const requiredCredits = Number(process.env.PPT_REQUIRED_CREDITS);
      //   await refundCredits({ userId, amount: requiredCredits });
      // }

      if (isAuthError) {
        return NextResponse.json(
          {
            error: "INVALID_API_KEY",
            message:
              "Invalid OpenRouter API key. Please check your API key and try again.",
          },
          { status: 401 }
        );
      }

      throw err;
    }

    const presentationId = isGuestMode ? `${nanoid(10)}_gm` : nanoid(10);
    const checkTicket = isGuestMode ? `gm_${nanoid(32)}` : nanoid(32);

    if (!isGuestMode && session) {
      await prisma.outline.create({
        data: {
          id: presentationId,
          userId,
          topic: instructions,
          content: slideObject as any,
          finalContent: "",
        },
      });
    }

    const genKey = getGenerationRedisKey(checkTicket);
    await redis.set(
      genKey,
      JSON.stringify({
        userId: isGuestMode ? "guest" : userId,
        presentationId,
      }),
      {
        ex: 300,
      }
    );

    return NextResponse.json(
      {
        slidesOutline: slideObject,
        presentationId,
        ticket: checkTicket,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("[outline] request failed", {
      name: err.name,
      message: err.message,
      code: err.code,
      cause: err.cause?.code ?? err.cause?.message ?? err.cause,
    });
    return NextResponse.json(
      {
        error: "UNKNOWN_ERROR",
        message: err.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}
