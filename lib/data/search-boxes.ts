import { countSearchBoxMatches } from "@/lib/matching/rules";
import { flattenRules } from "@/lib/matching/tree";
import { createMockId } from "@/lib/mock/store";
import type { SearchBox, SearchBoxFormValues } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { readDb, writeDb } from "./db";

export type SearchBoxUsage = { id: string; name: string };

export async function listSearchBoxes(): Promise<SearchBox[]> {
  return readDb((db) => db.searchBoxes);
}

/** Campaigns whose criteria reference each search box. */
export async function getSearchBoxUsage(): Promise<Record<string, SearchBoxUsage[]>> {
  return readDb((db) => {
    const usage: Record<string, SearchBoxUsage[]> = {};
    for (const campaign of db.campaigns) {
      const boxIds = new Set(
        flattenRules(campaign.criteria).flatMap((rule) =>
          rule.source.type === "search_box" ? [rule.source.searchBoxId] : [],
        ),
      );
      for (const boxId of boxIds) (usage[boxId] ??= []).push({ id: campaign.id, name: campaign.name });
    }
    return usage;
  });
}

export async function saveSearchBox(values: SearchBoxFormValues, id?: string): Promise<SearchBox> {
  return writeDb((db) => {
    const box: SearchBox = { ...values, id: id ?? createMockId("sb"), updatedAt: now().toISOString() };
    db.searchBoxes = id
      ? db.searchBoxes.map((candidate) => (candidate.id === id ? box : candidate))
      : [...db.searchBoxes, box];
    return box;
  });
}

/** Deletes a box unless a campaign still uses it. Returns the blocking campaigns. */
export async function deleteSearchBox(id: string): Promise<SearchBoxUsage[]> {
  const usage = (await getSearchBoxUsage())[id] ?? [];
  if (usage.length) return usage;
  await writeDb((db) => {
    db.searchBoxes = db.searchBoxes.filter((box) => box.id !== id);
  });
  return [];
}

/** Test panel: matches per covered field and in total, over all profiles. */
export async function testSearchBox(values: Pick<SearchBoxFormValues, "terms" | "fields">) {
  return readDb((db) => {
    const draft: SearchBox = { ...values, id: "draft", name: "draft", description: "", updatedAt: "" };
    return { ...countSearchBoxMatches(db.profiles, draft), profileCount: db.profiles.length };
  });
}
