import { AVATAR_COLORS, resolveAvatarColor } from "@/config/avatar-colors";
import { cn } from "@/lib/utils/cn";

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Initials on the person's own colour; a missing or unknown colour falls back to a hash of the name. */
export function Avatar({ name, color, className }: { name: string; color?: string | null; className?: string }) {
  const { bg, fg } = AVATAR_COLORS[resolveAvatarColor(color, name)];
  return (
    <span
      aria-hidden
      style={{ backgroundColor: bg, color: fg }}
      className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors duration-200 select-none", className)}
    >
      {initialsOf(name)}
    </span>
  );
}
