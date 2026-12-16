export function extractErrorMessage(data: unknown): string {
    if (!data) return "Une erreur est survenue";

    if (typeof data === "string") return data;

    if (Array.isArray(data)) return data.join(", ");

    if (typeof data === "object") {
        const obj = data as Record<string, unknown>;
        if (Array.isArray(obj.detail)) return (obj.detail as string[]).join(", ");
        if (typeof obj.detail === "string") return obj.detail;
        if (typeof obj.message === "string") return obj.message;
        if (typeof obj.error === "string") return obj.error;

        // DRF validation errors: {"field": ["msg"], "non_field_errors": ["msg"], "nested": {"sub": ["msg"]}}
        // Field names are API keys (not translated), so only the already-translated messages are shown.
        const messages = collectMessages(obj);
        if (messages.length > 0) return messages.join(" ");
    }

    return "Une erreur est survenue";
}


function collectMessages(value: unknown): string[] {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.flatMap(collectMessages);
    if (value && typeof value === "object") return Object.values(value).flatMap(collectMessages);
    return [];
}


export async function parseErrorResponse(res: Response): Promise<string> {
    return (await parseErrorBody(res)).message;
}


/** Translated message plus the raw body (e.g. the AI endpoints' stable `code`). */
export async function parseErrorBody(res: Response): Promise<{ message: string; data: unknown }> {
    try {
        const data = await res.json();
        return { message: extractErrorMessage(data), data };
    } catch {
        return { message: `API Error ${res.status}`, data: null };
    }
}


export class ApiError extends Error {
    /** Stable error code when the API sends one (`{"code": "...", "detail": "..."}`). */
    public code?: string;

    constructor(public status: number, message: string, public data: unknown = null) {
        super(message);
        this.name = "ApiError";
        if (data && typeof data === "object" && typeof (data as { code?: unknown }).code === "string") {
            this.code = (data as { code: string }).code;
        }
    }
}


export function buildHeaders({
    locale,
    accessToken,
    cookieHeader,
}: {
    locale: string;
    accessToken?: string | null;
    cookieHeader?: string;
}) {
    return {
        "Content-Type": "application/json",
        "Accept-Language": locale,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    };
}