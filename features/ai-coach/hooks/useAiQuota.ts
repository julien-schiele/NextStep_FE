"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { fetchFromClient } from "@/lib/api/client";
import { AIQuotaType } from "@/types/api/ai";

const REFRESH_INTERVAL_MS = 60_000;

/**
 * Live AI quota: starts from the server-rendered value, then re-fetches
 * GET /ai/quota/ every minute and whenever the tab becomes visible again.
 * `refresh()` is meant to be called after a generation (or a 429).
 */
export function useAiQuota(initialQuota: AIQuotaType | null) {
    const locale = useLocale();
    const [quota, setQuota] = useState<AIQuotaType | null>(initialQuota);
    const [stale, setStale] = useState(false);

    const refresh = useCallback(async () => {
        try {
            const next = await fetchFromClient<AIQuotaType>("/ai/quota/", locale);
            setQuota(next);
            setStale(false);
        } catch {
            // Keep the last known value; the card says it may be out of date.
            setStale(true);
        }
    }, [locale]);

    useEffect(() => {
        const interval = window.setInterval(() => {
            if (document.visibilityState === "visible") void refresh();
        }, REFRESH_INTERVAL_MS);

        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") void refresh();
        };
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            window.clearInterval(interval);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, [refresh]);

    // setQuota: apply the quota returned by generate-program/ without another request.
    return { quota, stale, refresh, setQuota };
}
