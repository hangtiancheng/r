import type { ModuleKind, ModuleTarget, ResumeDoc } from "@/lib/types";

export interface ModuleEntry {
  id: string;
  name: string;
  hidden: boolean;
}

export interface ModuleMeta {
  kind: ModuleKind;
  label: string;
  entries?: (doc: ResumeDoc) => ModuleEntry[];
}

export const MODULES: ModuleMeta[] = [
  { kind: "base", label: "Personal details" },
  {
    kind: "edu",
    label: "Education",
    entries: (d) =>
      d.edu.map((i) => ({ id: i.id, name: i.school, hidden: !!i.hidden })),
  },
  {
    kind: "work",
    label: "Work experience",
    entries: (d) =>
      d.works.map((i) => ({ id: i.id, name: i.company, hidden: !!i.hidden })),
  },
  {
    kind: "project",
    label: "Projects",
    entries: (d) =>
      d.projects.map((i) => ({ id: i.id, name: i.name, hidden: !!i.hidden })),
  },
  {
    kind: "honor",
    label: "Awards",
    entries: (d) =>
      d.honors.map((i) => ({ id: i.id, name: i.name, hidden: !!i.hidden })),
  },
];

export function defaultModuleName(kind: ModuleKind): string {
  return MODULES.find((module) => module.kind === kind)!.label;
}

export function moduleName(doc: ResumeDoc, kind: ModuleKind): string {
  return doc.moduleNames?.[kind]?.trim() || defaultModuleName(kind);
}

export function setModuleName(doc: ResumeDoc, kind: ModuleKind, name: string) {
  const trimmed = name.trim();
  const names = { ...doc.moduleNames };
  if (!trimmed || trimmed === defaultModuleName(kind)) delete names[kind];
  else names[kind] = trimmed;
  if (Object.keys(names).length) doc.moduleNames = names;
  else delete doc.moduleNames;
}

export function isModuleHidden(doc: ResumeDoc, kind: ModuleKind): boolean {
  return (doc.hiddenModules ?? []).includes(kind);
}

export function targetKey(target: ModuleTarget): string {
  return "kind" in target ? `kind:${target.kind}` : `custom:${target.customId}`;
}

export function orderedModuleTargets(doc: ResumeDoc): ModuleTarget[] {
  const targets: ModuleTarget[] = [
    ...MODULES.map(({ kind }) => ({ kind })),
    ...doc.customModules.map(({ id }) => ({ customId: id })),
  ];
  const remaining = new Map(
    targets.map((target) => [targetKey(target), target]),
  );
  const ordered: ModuleTarget[] = [];
  for (const key of Array.isArray(doc.moduleOrder) ? doc.moduleOrder : []) {
    const target = remaining.get(key);
    if (!target) continue;
    ordered.push(target);
    remaining.delete(key);
  }
  // Append any missing targets for display. Imports require a complete order.
  return [...ordered, ...remaining.values()];
}

export function isSameTarget(
  a: ModuleTarget | null,
  b: ModuleTarget | null,
): boolean {
  if (a === null || b === null) return a === b;
  return targetKey(a) === targetKey(b);
}
