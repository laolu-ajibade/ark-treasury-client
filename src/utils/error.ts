export function formatFieldName(field: string): string {
  const cleaned = field
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
  if (!cleaned) return "Input";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export function humanizeValidationIssue(field: string, message: string): string {
  const label = formatFieldName(field);
  const lower = message.toLowerCase();

  if (lower.includes("invalid email")) {
    return `${label} must be a valid email address.`;
  }
  if (lower.includes("too small") || lower.includes("at least")) {
    const numMatch = /(\d+)/.exec(message);
    if (numMatch && lower.includes("character")) {
      return `${label} must be at least ${numMatch[1]} characters.`;
    }
    if (numMatch) {
      return `${label} must be at least ${numMatch[1]}.`;
    }
  }
  if (lower.includes("too big") || lower.includes("at most")) {
    const numMatch = /(\d+)/.exec(message);
    if (numMatch) {
      return `${label} must be at most ${numMatch[1]}.`;
    }
  }
  if (lower.includes("required")) {
    return `${label} is required.`;
  }

  return message;
}

export function toUserFriendlyError(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (typeof err === "string") {
    const trimmed = err.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }

  if (err instanceof Error) {
    const msg = err.message.trim();
    if (!msg) return fallback;

    const lower = msg.toLowerCase();
    if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
      return "Unable to reach the treasury server. Please check your connection and try again.";
    }
    if (lower.includes("status 401") || lower.includes("unauthorized")) {
      return "Your session has expired. Please sign in again.";
    }
    if (lower.includes("status 403") || lower.includes("forbidden")) {
      return "You do not have permission to perform this action.";
    }
    if (lower.includes("status 500") || lower.includes("internal server error")) {
      return "An unexpected server error occurred. Please try again shortly.";
    }
    if (lower.includes("prisma") || lower.includes("sql") || lower.includes("stack")) {
      return fallback;
    }

    return msg;
  }

  return fallback;
}

const EXTERNAL_ERROR_PATTERNS = [
  "__firefox__",
  "window.ethereum",
  "resizeobserver loop",
  "webkit-masked-url://",
  "safari-extension://",
  "chrome-extension://",
  "moz-extension://",
];

const EXTERNAL_SCRIPT_PREFIXES = [
  "chrome-extension://",
  "moz-extension://",
  "safari-extension://",
  "safari-web-extension://",
  "webkit-masked-url://",
  "user-script:",
];

/**
 * Returns true when a global window error or rejection originates from browser-injected
 * scripts (e.g. Brave/Firefox iOS reader or wallet shims), browser extensions, or
 * opaque cross-origin scripts rather than first-party application code.
 */
export function isExternalOrBenignBrowserError(
  err: unknown,
  filename?: string,
  origin?: string,
): boolean {
  const message = typeof err === "string" ? err : err instanceof Error ? err.message : "";
  const lower = message.trim().toLowerCase();

  if (lower === "script error." || lower === "script error") {
    return true;
  }

  if (EXTERNAL_ERROR_PATTERNS.some((pattern) => lower.includes(pattern))) {
    return true;
  }

  if (filename) {
    const lowerFile = filename.toLowerCase();
    if (EXTERNAL_SCRIPT_PREFIXES.some((prefix) => lowerFile.startsWith(prefix))) {
      return true;
    }
    if (origin && origin !== "null" && !filename.startsWith(origin)) {
      return true;
    }
  }

  return false;
}
