import { components } from "@/types/api/generated";


/**
 * Base schemas from OpenAPI
 */
export type AIQuotaType = components["schemas"]["AIQuota"];
export type AIBlockingReasonType = components["schemas"]["AIBlockingReasonEnum"];
export type AIUsageType = components["schemas"]["AIUsage"];
export type AIProgramPreviewType = components["schemas"]["AIProgramPreview"];
export type GenerateProgramRequestType = components["schemas"]["GenerateProgramRequest"];
export type GenerateProgramResponseType = components["schemas"]["GenerateProgramResponse"];
export type SaveProgramRequestType = components["schemas"]["SaveProgramRequest"];
export type SaveProgramResponseType = components["schemas"]["SaveProgramResponse"];
export type AIErrorType = components["schemas"]["AIError"];
