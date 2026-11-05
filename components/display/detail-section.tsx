import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LongText } from "./long-text";
import { LONG_TEXT_CHARS } from "./long-text-limit";

export type DetailItem = { label: string; value: ReactNode; wide?: boolean };

/** A titled card of label/value pairs. Empty values render as an em dash; long text gets "See more". */
export function DetailSection({ title, icon: Icon, items }: { title: string; icon: LucideIcon; items: DetailItem[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <Icon aria-hidden className="size-4 text-ink-muted" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          {items.map((item) => (
            <div key={item.label} className={item.wide ? "col-span-2" : undefined}>
              <dt className="text-xs text-ink-muted">{item.label}</dt>
              <dd className="mt-0.5 text-sm break-words text-ink tabular-nums">
                {item.value === null || item.value === undefined || item.value === "" ? (
                  <span className="text-ink-subtle">—</span>
                ) : typeof item.value === "string" && item.value.length > LONG_TEXT_CHARS ? (
                  <LongText label={item.label} text={item.value} />
                ) : (
                  item.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
