"use client";

import { Check, Copy, Maximize2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

type LongTextProps = {
  /** Field name, used as the modal title. */
  label: string;
  text: string;
  /** Compact stand-in for the card; defaults to the first three lines. */
  preview?: ReactNode;
  description?: string;
  /** Formatted full view for the modal; defaults to the raw text. */
  children?: ReactNode;
};

/** Keeps long values from stretching a card: a short preview, the full value in a modal. */
export function LongText({ label, text, preview, description, children }: LongTextProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy. Select the text instead.");
    }
  };

  return (
    <div className="min-w-0">
      {preview ?? <p className="line-clamp-3 break-words">{text}</p>}
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
            <Maximize2 aria-hidden className="size-3" /> See more
          </button>
        </DialogTrigger>
        <DialogContent
          title={label}
          description={description}
          className="max-w-2xl"
          footer={
            <Button variant="secondary" onClick={copy}>
              {copied ? <Check /> : <Copy />} Copy
            </Button>
          }
        >
          {children ?? <p className="text-sm leading-6 break-words whitespace-pre-wrap text-ink">{text}</p>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
