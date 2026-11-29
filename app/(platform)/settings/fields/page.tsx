import type { Metadata } from "next";
import { NoAccess } from "@/components/feedback/no-access";
import { FieldLibrary } from "@/components/settings/field-library";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getFieldLibrary } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Field Library" };

export default async function FieldLibraryPage() {
  // Checked here too: a page segment can be requested without its layout.
  const [fields, user] = await Promise.all([getFieldLibrary(), getCurrentUser()]);
  if (!can(user.role, "settings.manage")) return <NoAccess message="Only admins can change the field library." />;
  return <FieldLibrary fields={fields} />;
}
