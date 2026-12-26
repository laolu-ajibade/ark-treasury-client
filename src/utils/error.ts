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
