"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { P } from "@/components/ui/text";
import { fetchFromClient } from "@/lib/api/client";
import { AIQuotaType, GenerateProgramRequestType, GenerateProgramResponseType } from "@/types/api/ai";
import { ProgramFiltersType } from "@/types/api/programs";
import { useAiQuota } from "@/features/ai-coach/hooks/useAiQuota";
import { AiQuotaCard } from "./AiQuotaCard";
import { AiCoachForm } from "./AiCoachForm";
import { AiGenerationError } from "./AiGenerationError";
import { AiProgramPreview } from "./AiProgramPreview";

interface Props {
    initialQuota: AIQuotaType | null;
    filters: ProgramFiltersType;
}

export function AiCoachClient({ initialQuota, filters }: Props) {
    const t = useTranslations("AiCoachPage");
    const locale = useLocale();
    const { quota, stale, refresh, setQuota } = useAiQuota(initialQuota);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [result, setResult] = useState<GenerateProgramResponseType | null>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    const levelDict = Object.fromEntries(filters.level.map((l) => [l.value, l.label]));
    const focusAxesDict = Object.fromEntries(filters.focus_axes.map((a) => [a.value, a.label]));

    const generate = async (values: GenerateProgramRequestType) => {
        setError(null);
        setIsGenerating(true);
        try {
            const response = await fetchFromClient<GenerateProgramResponseType>(
                "/ai/generate-program/", locale, "POST", values
            );
            setResult(response);
            setQuota(response.quota); // the response already holds the updated quota
        } catch (e) {
            setError(e as Error);
            void refresh(); // 429 / 503 / failed generation: show the real remaining quota
        } finally {
            setIsGenerating(false);
        }
    };

    // Bring the new preview into view once it is rendered.
    useEffect(() => {
        if (result) previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [result]);

    return (
        <div className="w-full space-y-10">
            <div className="grid gap-6 md:grid-cols-3 items-start">
                <div className="md:col-span-2 space-y-6">
                    <AiCoachForm
                        goals={filters.focus}
                        levels={filters.level}
                        isGenerating={isGenerating}
                        disabled={quota !== null && !quota.can_generate}
                        onSubmit={generate}
                    />
                    {error && <AiGenerationError error={error} />}
                    <P className="text-xs text-muted-foreground">{t("disclaimer")}</P>
                </div>
                <AiQuotaCard quota={quota} stale={stale} />
            </div>

            {isGenerating && (
                <Card className="w-full space-y-4" aria-live="polite">
                    <P>{t("form.generating_hint")}</P>
                    <div className="h-8 w-2/3 bg-muted rounded animate-pulse" />
                    <div className="h-4 w-full bg-muted rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-muted rounded animate-pulse" />
                    <div className="h-24 w-full bg-muted rounded animate-pulse" />
                </Card>
            )}

            {result && !isGenerating && (
                <div ref={previewRef} className="scroll-mt-24">
                    <AiProgramPreview
                        key={result.draft_id}
                        result={result}
                        levelLabel={levelDict[result.program.level]}
                        focusAxesDict={focusAxesDict}
                    />
                </div>
            )}
        </div>
    );
}
