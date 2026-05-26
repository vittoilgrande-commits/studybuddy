import "server-only";

export function isLegacyStudySessionTypeError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as { code?: string; message?: string };

  return (
    record.code === "22P02" ||
    record.message?.includes("invalid input value for enum") === true ||
    record.message?.includes("study_session_type") === true
  );
}
