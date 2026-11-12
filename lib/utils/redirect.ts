/** True for the error Next throws in the browser when a server action redirects. */
export const isRedirect = (error: unknown) =>
  error instanceof Error && "digest" in error && typeof error.digest === "string" && error.digest.startsWith("NEXT_REDIRECT");
