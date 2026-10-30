"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { collectCriteriaIssues } from "@/lib/schemas/criteria";
import type { CriteriaGroup, CriteriaNode, FieldDefinition, SearchBox } from "@/lib/types";
import { appendChild, createGroup, createRule, duplicateNode, mapNode, removeNode } from "./tree-ops";

type BuilderContextValue = {
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  /** Issue message per node id; empty until errors should be shown. */
  issues: Map<string, string>;
  updateNode: (id: string, update: (node: CriteriaNode) => CriteriaNode) => void;
  removeNode: (id: string) => void;
  duplicateNode: (id: string) => void;
  addRule: (groupId: string) => void;
  addGroup: (groupId: string) => void;
};

const BuilderContext = createContext<BuilderContextValue | null>(null);

type BuilderProviderProps = {
  value: CriteriaGroup;
  onChange: (next: CriteriaGroup) => void;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  showErrors: boolean;
  children: ReactNode;
};

/** Gives every node in the tree its editing commands without prop drilling. */
export function BuilderProvider({ value, onChange, fields, searchBoxes, showErrors, children }: BuilderProviderProps) {
  const context = useMemo<BuilderContextValue>(
    () => ({
      fields,
      searchBoxes,
      issues: showErrors ? collectCriteriaIssues(value) : new Map(),
      updateNode: (id, update) => onChange(mapNode(value, id, update)),
      removeNode: (id) => onChange(removeNode(value, id)),
      duplicateNode: (id) => onChange(duplicateNode(value, id)),
      addRule: (groupId) => onChange(appendChild(value, groupId, createRule())),
      addGroup: (groupId) => onChange(appendChild(value, groupId, createGroup())),
    }),
    [value, onChange, fields, searchBoxes, showErrors],
  );
  return <BuilderContext value={context}>{children}</BuilderContext>;
}

export function useBuilder(): BuilderContextValue {
  const context = useContext(BuilderContext);
  if (!context) throw new Error("useBuilder must be used inside BuilderProvider.");
  return context;
}
