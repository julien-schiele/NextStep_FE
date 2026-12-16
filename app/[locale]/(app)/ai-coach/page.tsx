import { getTranslations } from "next-intl/server";
import { fetchFromServer } from "@/lib/api/server";
import { protectedPage } from "@/lib/auth/server";
import { Stack } from "@/components/layout/Stack";
import { H1, P } from "@/components/ui/text";
import { AiQuotaCard } from "@/features/ai-coach/components/AiQuotaCard";
import { AIQuotaType } from "@/types/api/ai";


async function AiCoachPage() {
    const t = await getTranslations("AiCoachPage");

    // The widget still renders (with an "unavailable" message) if the quota can't be read.
    let quota: AIQuotaType | null = null;
    try {
        quota = await fetchFromServer<AIQuotaType>("/ai/quota/", "GET");
    } catch {
        quota = null;
    }

    return (
        <section>
            <Stack size="xl">
                <div className="space-y-4">
                    <H1>{t("title")}</H1>
                    <P className="text-base">{t("subtitle")}</P>
                </div>

                <AiQuotaCard initialQuota={quota} />
            </Stack>
        </section>
    );
}

export default protectedPage(AiCoachPage)
