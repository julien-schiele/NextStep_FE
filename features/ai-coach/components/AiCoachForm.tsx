"use client";

import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Dumbbell, Sparkles } from "lucide-react";
import { ImSpinner9 } from "react-icons/im";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { H3, P } from "@/components/ui/text";
import { GenerateProgramRequestType } from "@/types/api/ai";
import { FocusEnumType, LevelEnumType, ProgramFiltersType } from "@/types/api/programs";

// Bounds enforced by the API (GenerateProgramRequestSerializer).
const SESSIONS_PER_WEEK = [1, 2, 3, 4];
const WEEKS = [1, 2, 3, 4];
const NOTES_MAX_LENGTH = 200;

type FormValues = {
    goal: FocusEnumType;
    level: LevelEnumType;
    sessions_per_cycle: string;
    cycles: string;
    notes: string;
};

interface Props {
    goals: ProgramFiltersType["focus"];
    levels: ProgramFiltersType["level"];
    isGenerating: boolean;
    /** Quota or service unavailable: the form stays visible but can't be sent. */
    disabled: boolean;
    onSubmit: (values: GenerateProgramRequestType) => Promise<void>;
}

export function AiCoachForm({ goals, levels, isGenerating, disabled, onSubmit }: Props) {
    const t = useTranslations("AiCoachPage.form");

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: {
            goal: goals[0]?.value as FocusEnumType,
            level: (levels.find((l) => l.value === "beginner") ?? levels[0])?.value as LevelEnumType,
            sessions_per_cycle: "3",
            cycles: "2",
            notes: "",
        },
    });

    const notesLength = useWatch({ control, name: "notes" })?.length ?? 0;

    const submit = (values: FormValues) =>
        onSubmit({
            goal: values.goal,
            level: values.level,
            sessions_per_cycle: Number(values.sessions_per_cycle),
            cycles: Number(values.cycles),
            notes: values.notes.trim(),
        });

    return (
        <Card className="w-full">
            <form onSubmit={handleSubmit(submit)} className="space-y-6" aria-busy={isGenerating}>
                <div className="space-y-2">
                    <H3>{t("title")}</H3>
                    <P>{t("subtitle")}</P>
                </div>

                <fieldset disabled={isGenerating} className="grid gap-4 sm:grid-cols-2">
                    <Select id="ai-goal" label={t("goal")} className="w-full" {...register("goal", { required: true })}>
                        {goals.map((g) => (
                            <option key={g.value} value={g.value}>{g.label}</option>
                        ))}
                    </Select>

                    <Select id="ai-level" label={t("level")} className="w-full" {...register("level", { required: true })}>
                        {levels.map((l) => (
                            <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                    </Select>

                    <Select id="ai-sessions" label={t("sessions_per_week")} className="w-full" {...register("sessions_per_cycle")}>
                        {SESSIONS_PER_WEEK.map((n) => (
                            <option key={n} value={n}>{t("sessions_per_week_option", { count: n })}</option>
                        ))}
                    </Select>

                    <Select id="ai-weeks" label={t("weeks")} className="w-full" {...register("cycles")}>
                        {WEEKS.map((n) => (
                            <option key={n} value={n}>{t("weeks_option", { count: n })}</option>
                        ))}
                    </Select>
                </fieldset>

                <fieldset disabled={isGenerating} className="space-y-1">
                    <Input
                        label={t("notes")}
                        placeholder={t("notes_placeholder")}
                        maxLength={NOTES_MAX_LENGTH}
                        {...register("notes", {
                            maxLength: { value: NOTES_MAX_LENGTH, message: t("notes_too_long") },
                        })}
                        error={errors.notes?.message}
                    />
                    <div className="text-right text-xs text-muted-foreground">
                        {notesLength} / {NOTES_MAX_LENGTH}
                    </div>
                </fieldset>

                {/* No equipment field: the exercise catalog is bodyweight only. */}
                <P className="flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 shrink-0" aria-hidden />
                    {t("equipment")}
                </P>

                <Button type="submit" className="w-full" disabled={disabled || isGenerating}>
                    {isGenerating ? (
                        <>
                            <ImSpinner9 className="animate-spin" aria-hidden />
                            {t("generating")}
                        </>
                    ) : (
                        <>
                            <Sparkles aria-hidden />
                            {t("submit")}
                        </>
                    )}
                </Button>

                {isGenerating && <P className="text-center text-xs">{t("generating_hint")}</P>}
            </form>
        </Card>
    );
}
