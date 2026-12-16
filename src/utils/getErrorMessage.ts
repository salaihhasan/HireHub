// Extracts a clear, actionable message from standard Errors and Supabase error objects
export function getErrorMessage(
  error: unknown,
  fallback = "An unexpected error occurred."
): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "object" && error !== null) {
    const err = error as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      code?: unknown;
    };

    const parts: string[] = [];

    if (typeof err.message === "string" && err.message.trim()) {
      parts.push(err.message.trim());
    }
    if (typeof err.details === "string" && err.details.trim()) {
      parts.push(err.details.trim());
    }
    if (typeof err.hint === "string" && err.hint.trim()) {
      parts.push(`Hint: ${err.hint.trim()}`);
    }
    if (typeof err.code === "string" && err.code.trim() && parts.length > 0) {
      parts.push(`(Code: ${err.code.trim()})`);
    }

    if (parts.length > 0) {
      return parts.join(" — ");
    }
  }

  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  return fallback;
}
