import { getTranslations } from "next-intl/server";
import { fetchFromServer } from "@/lib/api/server";
import { protectedPage } from "@/lib/auth/server";
import { Stack } from "@/components/layout/Stack";
import { H1, P } from "@/components/ui/text";
import { AiCoachClient } from "@/features/ai-coach/components/AiCoachClient";
import { AIQuotaType } from "@/types/api/ai";
import { ProgramFiltersType } from "@/types/api/programs";


async function AiCoachPage() {
    const t = await getTranslations("AiCoachPage");

    // Translated goal / level / focus axis labels, as on the program list.
    const filters = await fetchFromServer<ProgramFiltersType>("/programs/filters");

    // The quota widget still renders (with an "unavailable" message) if the quota can't be read.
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

                <AiCoachClient initialQuota={quota} filters={filters} />
            </Stack>
        </section>
    );
}

export default protectedPage(AiCoachPage)
