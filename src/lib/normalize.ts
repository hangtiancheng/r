import { Ajv2020 } from "ajv/dist/2020.js";
import schema from "@/data/resume.schema.json";
import {
  MODULES,
  orderedModuleTargets,
  setModuleName,
  targetKey,
} from "@/lib/modules";
import type { ResumeDoc } from "@/lib/types";

const check = new Ajv2020({ ownProperties: true }).compile<ResumeDoc>(schema);

function checkIds(items: { id: string }[], label: string) {
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error(`Duplicate IDs in ${label}.`);
}

export function normalizeResume(value: unknown): ResumeDoc {
  if (!check(value)) {
    const error = check.errors?.[0];
    throw new Error(
      `Invalid resume at ${error?.instancePath || "the root object"} (${error?.message || "schema mismatch"}).`,
    );
  }
  checkIds(value.edu, "Education");
  checkIds(value.works, "Work experience");
  for (const work of value.works) checkIds(work.details, "Work details");
  checkIds(value.projects, "Projects");
  checkIds(value.honors, "Awards");
  checkIds(value.customModules, "Custom section");
  const {
    id,
    title,
    base,
    edu,
    works,
    projects,
    honors,
    customModules,
    hiddenModules,
    updatedAt,
  } = value;
  const moduleOrder = orderedModuleTargets(value).map(targetKey);
  if (
    moduleOrder.length !== value.moduleOrder.length ||
    moduleOrder.some((key, i) => key !== value.moduleOrder[i])
  )
    throw new Error("Include every section exactly once in moduleOrder.");
  const doc: ResumeDoc = {
    id,
    title,
    base,
    edu,
    works,
    projects,
    honors,
    customModules,
    hiddenModules,
    moduleOrder,
    updatedAt,
  };
  for (const { kind } of MODULES) {
    const name = value.moduleNames?.[kind];
    if (name) setModuleName(doc, kind, name);
  }
  return doc;
}
