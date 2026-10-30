import type { Metadata } from "next";
import { GeneralSettingsForm } from "@/components/settings/general-settings-form";
import { getGeneralSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "General settings" };

export default async function GeneralSettingsPage() {
  return <GeneralSettingsForm defaultValues={await getGeneralSettings()} />;
}
