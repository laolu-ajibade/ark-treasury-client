import type { ClientLogPayload, LogLevel } from "@/types";

export function logClient(level: LogLevel, payload: ClientLogPayload): void {
  if (process.env.NODE_ENV === "production" && level === "info") return;
  const line = `[${payload.scope}] ${payload.message}${payload.detail ? ` (${payload.detail})` : ""}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}
