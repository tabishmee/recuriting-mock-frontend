import { ExternalLink } from "lucide-react";
import { profileGorillaUrl } from "@/config/integrations";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type ProfileGorillaLinkProps = {
  profileId: string;
  profileName: string;
  /** "icon" sits beside a name in a table row; "button" is a header action. */
  variant?: "icon" | "button";
  className?: string;
};

/** Opens the profile in ProfileGorilla, in a new tab. */
export function ProfileGorillaLink({ profileId, profileName, variant = "button", className }: ProfileGorillaLinkProps) {
  const label = `Open ${profileName} in ProfileGorilla`;
  if (variant === "icon") {
    return (
      <a
        href={profileGorillaUrl(profileId)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title="Open in ProfileGorilla"
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-md text-ink-subtle opacity-60 transition-[opacity,color,background-color] duration-150 group-hover/row:opacity-100 hover:bg-accent-soft hover:text-accent focus-visible:opacity-100",
          className,
        )}
      >
        <ExternalLink aria-hidden className="size-3.5" />
      </a>
    );
  }
  return (
    <a
      href={profileGorillaUrl(profileId)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(buttonVariants({ variant: "secondary" }), className)}
    >
      <ExternalLink aria-hidden /> Open in ProfileGorilla
    </a>
  );
}
