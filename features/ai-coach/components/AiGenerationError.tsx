"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { H4, P } from "@/components/ui/text";
import { ApiError } from "@/lib/api/core";

// Stable codes of the AI endpoints (backend apps/ai_coach/exceptions.py).
const KNOWN_CODES = [
    "USER_QUOTA_EXCEEDED",
    "GLOBAL_DAILY_CAP_REACHED",
    "THROTTLED",
    "AI_DISABLED",
    "NOT_ENOUGH_EXERCISES",
    "AI_INVALID_OUTPUT",
    "AI_OUTPUT_TRUNCATED",
    "AI_PROVIDER_ERROR",
    "PROMPT_TOO_LARGE",
] as const;
type KnownCode = (typeof KNOWN_CODES)[number];

function errorKind(error: Error): KnownCode | "unknown" {
    const code = error instanceof ApiError ? error.code : undefined;
    return KNOWN_CODES.includes(code as KnownCode) ? (code as KnownCode) : "unknown";
}

interface Props {
    error: Error;
}

/**
 * Persistent message under the form. The server's `detail` is already translated
 * (Accept-Language) and says what happened; the title and hint say what to do next.
 */
export function AiGenerationError({ error }: Props) {
    const t = useTranslations("AiCoachPage.errors");
    const kind = errorKind(error);

    return (
        <Card role="alert" className="w-full border-destructive/40 bg-destructive/5 space-y-2">
            <H4 className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden />
                {t(`${kind}.title`)}
            </H4>
            {kind !== "unknown" && error.message && <P className="text-foreground">{error.message}</P>}
            <P>{t(`${kind}.hint`)}</P>
        </Card>
    );
}
