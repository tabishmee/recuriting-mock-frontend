"use client";

import { Eye, Monitor, Smartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { previewQuestionSetAction } from "@/lib/actions/content";
import type { Question } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type Device = "desktop" | "phone";

/**
 * "Preview": the real answer page recipients get after "I'm interested", built by the API from the questions
 * as they are now (unsaved edits included). Follow-up questions work; nothing can be submitted.
 */
export function QuestionSetPreview({ getQuestions }: { getQuestions: () => Question[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState<{ html: string; questions: number } | null>(null);
  const [device, setDevice] = useState<Device>("desktop");

  const show = async () => {
    setLoading(true);
    try {
      const result = await previewQuestionSetAction({ questions: getQuestions() });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setPage(result.data);
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const skipped = getQuestions().length - (page?.questions ?? 0);
  return (
    <>
      <Button variant="secondary" size="sm" onClick={show} loading={loading}>
        <Eye /> Preview
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-6xl"
          title="What recipients see"
          description={`After they click “I'm interested”${skipped > 0 ? ` · ${skipped} unfinished ${skipped === 1 ? "question is" : "questions are"} left out` : ""}`}
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-ink-muted">Try the answers: follow-up questions appear as they would. Nothing is saved.</p>
              <SegmentedControl
                aria-label="Preview size"
                size="sm"
                value={device}
                onValueChange={setDevice}
                options={[
                  { value: "desktop", label: "Desktop" },
                  { value: "phone", label: "Phone" },
                ]}
              />
            </div>
            <div className="flex justify-center overflow-hidden rounded-lg border border-border bg-surface-sunken p-3">
              {page ? (
                <div
                  className={cn(
                    "overflow-hidden bg-surface transition-[width] duration-300",
                    device === "phone" ? "w-[390px] max-w-full rounded-[22px] border-[6px] border-ink/80 shadow-pop" : "w-full rounded-md",
                  )}
                >
                  {/* The API's page; scripts run for the follow-up logic, but no forms, navigation or same-origin access. */}
                  <iframe title="Answer page preview" sandbox="allow-scripts" srcDoc={page.html} className="block h-[calc(85vh-15rem)] min-h-[22rem] w-full bg-surface" />
                </div>
              ) : (
                <Spinner label="Loading preview" className="my-24 size-6 text-ink-muted" />
              )}
            </div>
            <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
              {device === "phone" ? <Smartphone aria-hidden className="size-3.5" /> : <Monitor aria-hidden className="size-3.5" />}
              Sample company: Hart Roofing LLC
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
