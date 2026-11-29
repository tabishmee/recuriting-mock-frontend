"use client";

import { useSearchParams } from "next/navigation";
import { AuthNotice } from "./auth-notice";

const NOTICES = {
  "signed-out": { tone: "info", text: "You've signed out." },
  expired: { tone: "info", text: "Your session ended. Sign in again to continue." },
  revoked: { tone: "danger", text: "Your access to the Recruiting Engagement System has been removed. Contact an administrator." },
} as const;

/** Why the sign-in page is showing: signed out, session ended, access removed, or a password just reset. */
export function LoginNotice() {
  const params = useSearchParams();
  if (params.get("reset") === "1") return <AuthNotice tone="success" className="mt-6">Password updated. Sign in with your new password.</AuthNotice>;
  const reason = params.get("reason");
  const notice = reason && Object.hasOwn(NOTICES, reason) ? NOTICES[reason as keyof typeof NOTICES] : null;
  return notice ? <AuthNotice tone={notice.tone} className="mt-6">{notice.text}</AuthNotice> : null;
}
