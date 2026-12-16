"use client";

import { useLocale, useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { H3, P } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { AIQuotaType } from "@/types/api/ai";
import { useAiQuota } from "@/features/ai-coach/hooks/useAiQuota";

interface Props {
    initialQuota: AIQuotaType | null;
}

// Bar turns to the destructive colour once most of the daily budget is used.
const WARNING_PERCENT = 90;

export function AiQuotaCard({ initialQuota }: Props) {
    const t = useTranslations("AiCoachPage.quota");
    const locale = useLocale();
    const { quota, stale } = useAiQuota(initialQuota);

    if (!quota) {
        return (
            <Card className="w-full space-y-2">
                <H3>{t("title")}</H3>
                <P>{t("unavailable")}</P>
            </Card>
        );
    }

    const remaining = Math.max(0, quota.generations_limit - quota.generations_used);
    const tokenPercent = quota.tokens_limit > 0
        ? Math.min(100, Math.round((quota.tokens_used / quota.tokens_limit) * 100))
        : 0;
    const resetsAt = quota.resets_at ? new Date(quota.resets_at) : null;

    return (
        <Card className="w-full space-y-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <H3 className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" aria-hidden />
                    {t("title")}
                </H3>
                <Tag variant={quota.can_generate ? "default" : "destructive"} size="sm">
                    {quota.can_generate ? t("available") : t("blocked")}
                </Tag>
            </div>

            {/* REMAINING GENERATIONS */}
            <div className="space-y-1">
                <div className="text-4xl font-extrabold text-primary">
                    {remaining}
                    <span className="text-lg font-semibold text-muted-foreground"> / {quota.generations_limit}</span>
                </div>
                <P>{t("generations_remaining", { count: remaining })}</P>
            </div>

            {/* TOKEN USAGE */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span>{t("tokens")}</span>
                    <span>
                        {quota.tokens_used.toLocaleString(locale)} / {quota.tokens_limit.toLocaleString(locale)}
                    </span>
                </div>

                <div
                    role="progressbar"
                    aria-label={t("tokens")}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={tokenPercent}
                    className="w-full h-3 bg-muted rounded-full overflow-hidden"
                >
                    <div
                        className={cn(
                            "h-full transition-all duration-500",
                            tokenPercent >= WARNING_PERCENT ? "bg-destructive" : "bg-primary"
                        )}
                        style={{ width: `${tokenPercent}%` }}
                    />
                </div>

                <div className="text-right text-xs text-muted-foreground">
                    {t("tokens_percent", { percent: tokenPercent })}
                </div>
            </div>

            {/* STATUS */}
            {quota.blocking_reason && (
                <P className="text-destructive">{t(`blocking.${quota.blocking_reason}`)}</P>
            )}

            <div className="space-y-1">
                <P className="text-xs">
                    {resetsAt ? (
                        <>
                            {t("resets_at")}{" "}
                            <time dateTime={quota.resets_at!} suppressHydrationWarning>
                                {resetsAt.toLocaleString(locale, {
                                    day: "2-digit",
                                    month: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </time>
                        </>
                    ) : (
                        t("window")
                    )}
                </P>
                {stale && <P className="text-xs">{t("stale")}</P>}
            </div>
        </Card>
    );
}
