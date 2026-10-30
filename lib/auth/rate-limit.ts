import { MAX_FAILED_SIGN_INS, SIGN_IN_LOCKOUT_MINUTES } from "@/config/auth";

/**
 * Slows down password guessing: after too many failures for one email, sign-in
 * is refused until the window passes. In memory for now; per server process.
 */
const failures = new Map<string, number[]>();
const WINDOW_MS = SIGN_IN_LOCKOUT_MINUTES * 60_000;

function recent(email: string, nowMs: number): number[] {
  const kept = (failures.get(email) ?? []).filter((at) => nowMs - at < WINDOW_MS);
  failures.set(email, kept);
  return kept;
}

export function isLockedOut(email: string, nowMs: number = Date.now()): boolean {
  return recent(email, nowMs).length >= MAX_FAILED_SIGN_INS;
}

export function recordFailedSignIn(email: string, nowMs: number = Date.now()): void {
  failures.set(email, [...recent(email, nowMs), nowMs]);
}

export function clearFailedSignIns(email: string): void {
  failures.delete(email);
}
