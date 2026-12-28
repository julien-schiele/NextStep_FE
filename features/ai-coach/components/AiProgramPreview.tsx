"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Coins, Save } from "lucide-react";
import { ImSpinner9 } from "react-icons/im";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { H1, H3, P } from "@/components/ui/text";
import { ProgramRealisticSection } from "@/features/programs/components/detail/ProgramRealisticSection";
import { ProgramSessionsTimeline } from "@/features/programs/components/detail/ProgramSessionsTimeline";
import { useRouter } from "@/i18n/navigation";
import { fetchFromClient } from "@/lib/api/client";
import { ApiError } from "@/lib/api/core";
import { GenerateProgramResponseType, SaveProgramResponseType } from "@/types/api/ai";

// Axes not used by any catalog program have no label in /programs/filters.
const humanize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");

interface Props {
    result: GenerateProgramResponseType;
    levelLabel?: string;
    focusAxesDict: Record<string, string>;
}

export function AiProgramPreview({ result, levelLabel, focusAxesDict }: Props) {
    const t = useTranslations("AiCoachPage.preview");
    const locale = useLocale();
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [expired, setExpired] = useState(false);

    const { program, usage } = result;

    const save = async () => {
        setSaving(true);
        try {
            const saved = await fetchFromClient<SaveProgramResponseType>(
                "/ai/save-program/", locale, "POST", { draft_id: result.draft_id }
            );
            toast.success(t("saved"), { position: "bottom-center" });
            router.push(`/programs/${saved.program_id}`);
        } catch (e) {
            const error = e as Error;
            if (error instanceof ApiError && error.code === "DRAFT_ALREADY_SAVED") {
                // Already in "My programs" (double click, other tab): open it.
                const programId = (error.data as { program_id?: string } | null)?.program_id;
                if (programId) {
                    router.push(`/programs/${programId}`);
                    return;
                }
            }
            if (error instanceof ApiError && error.code === "DRAFT_EXPIRED") {
                setExpired(true);
            }
            toast.error(error.message, { position: "bottom-center" });
            setSaving(false);
        }
    };

    return (
        <section className="w-full space-y-10" aria-labelledby="ai-preview-title">
            {/* HEADER */}
            <Card className="p-5 md:p-10 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                    <Tag variant="default" size="sm">{t("ai_badge")}</Tag>
                    {levelLabel && <Tag variant="secondary" size="sm">{levelLabel}</Tag>}
                    {program.focus_axes.map((axis) => (
                        <Tag key={axis} variant="secondary" size="sm">{focusAxesDict[axis] ?? humanize(axis)}</Tag>
                    ))}
                    <Tag
                        variant="outline"
                        size="sm"
                        className="ml-auto gap-1 text-muted-foreground"
                        title={t("tokens_detail", { prompt: usage.prompt_tokens, completion: usage.completion_tokens })}
                    >
                        <Coins className="w-3 h-3" aria-hidden />
                        {t("tokens", { count: usage.total_tokens })}
                    </Tag>
                </div>

                <H1 id="ai-preview-title" className="text-primary break-words">{program.name}</H1>

                <div className="space-y-2">
                    <H3>{t("rationale")}</H3>
                    <P className="text-base break-words">{program.description}</P>
                </div>

                <P>
                    {t("summary", {
                        sessions: program.content.sessions_per_cycles,
                        weeks: program.content.total_cycles,
                        total: program.content.total_sessions,
                    })}
                </P>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <Button onClick={save} disabled={saving || expired} className="sm:w-auto">
                        {saving ? <ImSpinner9 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
                        {saving ? t("saving") : t("save")}
                    </Button>
                    <P className="text-xs">{expired ? t("expired") : t("draft_hint")}</P>
                </div>
            </Card>

            {(program.realistic_if?.length || program.not_realistic_if?.length) ? (
                <ProgramRealisticSection
                    realistic={program.realistic_if}
                    notRealistic={program.not_realistic_if}
                />
            ) : null}

            {/* DAY BY DAY: exercises resolved from the database catalog (names, resolution, zone) */}
            <ProgramSessionsTimeline cycles={program.content.cycles} />
        </section>
    );
}
