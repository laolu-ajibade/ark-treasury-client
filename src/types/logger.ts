export type LogLevel = "info" | "warn" | "error";

export interface ClientLogPayload {
  scope: string;
  message: string;
  detail?: string;
}
