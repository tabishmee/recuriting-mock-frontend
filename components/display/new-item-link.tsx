import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** "New …" action for the footer of a master list. */
export function NewItemLink({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="secondary" size="sm" className="w-full">
      <Link href={href} scroll={false}>
        <Plus /> {label}
      </Link>
    </Button>
  );
}
