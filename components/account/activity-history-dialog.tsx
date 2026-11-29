"use client";

import { History, LogIn, Monitor, RotateCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { loadMyActivityAction } from "@/lib/actions/auth";
import type { UserEvent } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { describeEvent } from "./activity-list";

type Kind = "sign_ins" | "all";
type Feed = { events: UserEvent[]; nextBefore: string | null; loading: boolean; error: string | null; loaded: boolean };

const FAILED = new Set(["sign_in_failed", "locked", "password_change_failed"]);
const EMPTY: Feed = { events: [], nextBefore: null, loading: false, error: null, loaded: false };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Day headings in UTC, like every other date in the app: "Today", "Yesterday", "Nov 27, 2026". */
function dayLabel(day: string) {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  if (day === today) return "Today";
  if (day === yesterday) return "Yesterday";
  const [y, m, d] = day.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1]} ${d}, ${y}`;
}

const groupByDay = (events: UserEvent[]) => [...Map.groupBy(events, (event) => event.at.slice(0, 10)).entries()];
const cleanIp = (ip: string | null) => ip?.replace(/^::ffff:/, "") ?? null;

type ActivityHistoryDialogProps = { kind: Kind; label: string; subjectName: string; size?: "sm" | "md" };

/** "View all": the full history in pages (sign-ins and devices, or every change), so the account page stays short. */
export function ActivityHistoryDialog({ kind: initialKind, label, subjectName, size = "sm" }: ActivityHistoryDialogProps) {
  // Chosen here: server pages can't pass icon components to a client component.
  const Icon = initialKind === "sign_ins" ? LogIn : History;
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>(initialKind);
  const [feeds, setFeeds] = useState<Record<Kind, Feed>>({ sign_ins: EMPTY, all: EMPTY });
  const feed = feeds[kind];

  const load = async (which: Kind, before?: string) => {
    setFeeds((all) => ({ ...all, [which]: { ...all[which], loading: true, error: null } }));
    const result = await loadMyActivityAction({ kind: which, before });
    setFeeds((all) => {
      const current = all[which];
      if (!result.ok) return { ...all, [which]: { ...current, loading: false, error: result.error } };
      const events = before ? [...current.events, ...result.data.events] : result.data.events;
      return { ...all, [which]: { events, nextBefore: result.data.nextBefore, loading: false, error: null, loaded: true } };
    });
  };

  const show = (which: Kind) => {
    setKind(which);
    if (!feeds[which].loaded && !feeds[which].loading) void load(which);
  };

  const failedSignIns = feed.events.filter((event) => FAILED.has(event.action)).length;

  return (
    <>
      <Button
        variant="secondary"
        size={size}
        onClick={() => {
          setOpen(true);
          show(initialKind);
        }}
      >
        <Icon /> {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-2xl"
          title="Account history"
          description="Where and when your account was used, and every change to it. Newest first; times in UTC."
          footer={
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-muted tabular-nums" aria-live="polite">
                {feed.loaded ? `${formatNumber(feed.events.length)} ${feed.events.length === 1 ? "entry" : "entries"}${feed.nextBefore ? " so far" : ""}` : ""}
              </p>
              <div className="flex gap-2">
                {feed.nextBefore ? (
                  <Button variant="secondary" loading={feed.loading} onClick={() => load(kind, feed.nextBefore ?? undefined)}>
                    Load older
                  </Button>
                ) : null}
                <Button variant="primary" onClick={() => setOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedControl
                aria-label="Which history to show"
                size="sm"
                value={kind}
                onValueChange={show}
                options={[
                  { value: "sign_ins", label: "Sign-ins & devices" },
                  { value: "all", label: "All activity" },
                ]}
              />
              {kind === "sign_ins" && feed.loaded ? (
                <p className={cn("text-xs", failedSignIns ? "text-danger" : "text-ink-muted")}>
                  {failedSignIns ? `${formatNumber(failedSignIns)} failed or blocked attempt${failedSignIns === 1 ? "" : "s"} below` : "No failed attempts below"}
                </p>
              ) : null}
            </div>

            <div className="max-h-[55vh] min-h-48 overflow-y-auto rounded-lg border border-border">
              {feed.error ? (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <p className="text-sm text-ink-muted">{feed.error}</p>
                  <Button variant="secondary" size="sm" onClick={() => load(kind)}>
                    <RotateCw /> Try again
                  </Button>
                </div>
              ) : !feed.loaded ? (
                <div className="grid place-items-center py-16">
                  <Spinner label="Loading history" className="size-6 text-ink-muted" />
                </div>
              ) : feed.events.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-ink-muted">Nothing here yet.</p>
              ) : (
                groupByDay(feed.events).map(([day, events]) => (
                  <section key={day}>
                    <h3 className="sticky top-0 z-10 border-b border-border bg-surface-muted/95 px-4 py-1.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase backdrop-blur-sm">
                      {dayLabel(day)}
                    </h3>
                    <ul className="divide-y divide-border">
                      {events.map((event) => {
                        const { label: text, dot, extra, by } = describeEvent(event, subjectName);
                        const ip = cleanIp(event.ip);
                        return (
                          <li key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dot)} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm text-ink">
                                {text}
                                {extra ? <span className="text-ink-muted"> {extra}</span> : null}
                                {by ? <span className="text-ink-muted"> · by {by}</span> : null}
                              </p>
                              {ip ? (
                                <p className="flex items-center gap-1 text-xs text-ink-muted">
                                  <Monitor aria-hidden className="size-3" />
                                  <span className="font-mono">{ip}</span>
                                </p>
                              ) : null}
                            </div>
                            <time dateTime={event.at} className="shrink-0 text-xs text-ink-muted tabular-nums">
                              {event.at.slice(11, 16)}
                            </time>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))
              )}
              {feed.loaded && !feed.nextBefore && feed.events.length > 0 ? (
                <p className="border-t border-border px-4 py-2.5 text-center text-xs text-ink-subtle">That&apos;s everything.</p>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
