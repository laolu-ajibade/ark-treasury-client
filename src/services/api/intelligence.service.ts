import { API_ENDPOINTS } from "@/constants";
import type { IntelligenceAnswer, IntelligenceSummary } from "@/types";
import { apiRequest } from "./client";

export async function fetchIntelligenceSummary(): Promise<IntelligenceSummary> {
  return apiRequest<IntelligenceSummary>(API_ENDPOINTS.INTELLIGENCE_SUMMARY);
}

export async function askIntelligenceQuestion(payload: {
  question: string;
  accountId?: string;
}): Promise<IntelligenceAnswer> {
  return apiRequest<IntelligenceAnswer>(API_ENDPOINTS.INTELLIGENCE_ASK, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
