import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PaperMarkdown } from "@/components/paper/paper-markdown";
import { DEFAULT_RESUME } from "@/lib/default-resume";
import { db, initResume, saveResume, RevisionConflict } from "@/lib/db";
import { parseResumeJson } from "@/lib/import";
import { validateResume } from "@/lib/validation";
import {
  moduleName,
  setModuleName,
  MODULES,
  orderedModuleTargets,
  targetKey,
} from "@/lib/modules";
import { entryListActions } from "@/lib/entry-list";
import { newWorkItem } from "@/lib/factories";
import { ageFrom, buildTags, formatRange, formatBirth } from "@/lib/format";
import type { ResumeDoc } from "@/lib/types";

const fresh = () => structuredClone(DEFAULT_RESUME);
test("Round-trip the default resume and hidden entries without the editor schema reference", () => {
  const doc = fresh();
  doc.moduleOrder.reverse();
  const parsed = parseResumeJson(
    JSON.stringify({ ...doc, $schema: "resume.schema.json" }),
  );
  assert.deepEqual(parsed, doc);
  assert.deepEqual(
    orderedModuleTargets(parsed).map(targetKey),
    doc.moduleOrder,
  );
});

test("Reject truncated JSON, missing fields, extra properties, and incorrect types", () => {
  for (const raw of ["{", "null", "[]", '{"title":"oops"}', '{"base":{}}'])
    assert.throws(() => parseResumeJson(raw));
  const doc = fresh();
  delete doc.moduleNames;
  for (const key of Object.keys(doc))
    assert.throws(() =>
      parseResumeJson(JSON.stringify({ ...doc, [key]: undefined })),
    );
  for (const value of [
    { ...doc, id: 2 },
    { ...doc, extra: 42 },
    { ...doc, edu: [null] },
    { ...doc, projects: [{ ...doc.projects[0], hidden: "false" }] },
    { ...doc, works: [{ ...doc.works[0], ongoing: 1 }] },
  ])
    assert.throws(() => parseResumeJson(JSON.stringify(value)));
});

const invalid: Record<string, (d: ResumeDoc) => void> = {
  "duplicate work details": (d) =>
    d.works[0].details.push(d.works[0].details[0]),
  "duplicate education IDs": (d) => d.edu.push(d.edu[0]),
  "blank custom section ID": (d) => (d.customModules[0].id = " "),
  "missing section": (d) => d.moduleOrder.pop(),
  "duplicate section": (d) => d.moduleOrder.push(d.moduleOrder[0]),
  "unknown section reference": (d) => (d.moduleOrder[0] = "custom:missing"),
  "out-of-range month": (d) => (d.base.birth = "2000-13"),
  "future employment start month": (d) => (d.base.workStart = "9999-12"),
  "reversed dates": (d) => (d.edu[0].end = "1999-01"),
  "invalid phone number": (d) => (d.base.tel = "123"),
  "invalid email address": (d) => (d.base.email = "foo@"),
  "missing award name": (d) => (d.honors[0].name = " "),
  "missing project name": (d) => (d.projects[0].name = ""),
  "missing company name": (d) => (d.works[0].company = ""),
  "missing custom section name": (d) => (d.customModules[0].name = " "),
};
for (const [name, mutate] of Object.entries(invalid))
  test("Reject " + name, () => {
    const doc = fresh();
    mutate(doc);
    assert.throws(() => parseResumeJson(JSON.stringify(doc)));
  });

test("Editing, hiding, and removing an entry leaves its neighbors intact", () => {
  const a = newWorkItem(),
    b = newWorkItem();
  assert.notEqual(a.details[0].id, b.details[0].id);
  let items = [a];
  const list = () => entryListActions(items, (next) => (items = next));
  list().add(b);
  list().toggleHidden(b.id);
  list().update(b.id, { company: "X" });
  assert.deepEqual(items, [a, { ...b, hidden: true, company: "X" }]);
  list().remove(b.id);
  assert.deepEqual(items, [a]);
});

test("Ongoing roles allow an empty end month and the Chinese resume respects birth display settings", () => {
  const doc = fresh();
  const item = doc.projects[0];
  item.ongoing = true;
  item.end = "";
  assert.match(formatRange(item), /至今$/);
  assert.deepEqual(validateResume(doc).issues, []);
  item.ongoing = false;
  assert.equal(validateResume(doc).issues[0].target, `project:${item.id}:end`);
  assert.ok(
    buildTags({
      ...doc.base,
      birthDisplay: "month",
      birth: "2001-03",
    }).includes("2001年3月"),
  );
});

test("Markdown preserves CJK text, lists, and safe links while blocking raw HTML, unsafe schemes, and image requests", () => {
  const source =
    '- [文档](https://example.org)\n- [bad](javascript:bad)\n- ![替代文本](https://example.org/tracker)\n\n<iframe src="https://example.org"></iframe>';
  const html = renderToStaticMarkup(createElement(PaperMarkdown, { source }));
  assert.match(html, /<ul>/);
  assert.match(html, /noopener noreferrer/);
  assert.match(html, /替代文本/);
  assert.doesNotMatch(html, /iframe|javascript:|tracker|<img/);
});

test("Concurrent initialization and writes preserve one resume and reject stale drafts", async () => {
  await db.resumes.put({ ...fresh(), id: 2 });
  await Promise.all([initResume(), initResume()]);
  const seed = await db.resumes.get(1);
  assert.ok(seed);
  const results = await Promise.allSettled(
    ["A", "B"].map((title) => saveResume({ ...seed, title }, seed.updatedAt)),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.ok(
    results.some(
      (r) => r.status === "rejected" && r.reason instanceof RevisionConflict,
    ),
  );
  const current = await db.resumes.get(1);
  assert.ok(current && current.updatedAt > seed.updatedAt);
  await initResume();
  assert.deepEqual(await db.resumes.get(1), current);
  await saveResume(DEFAULT_RESUME, current.updatedAt);
  await assert.rejects(
    saveResume(current, current.updatedAt),
    RevisionConflict,
  );
  db.close();
});

test("Built-in names use the panel defaults and survive a JSON round trip without changing identity", () => {
  const doc = fresh();
  delete doc.moduleNames;
  const order = orderedModuleTargets(doc);
  for (const { kind, label } of MODULES) {
    assert.equal(moduleName(doc, kind), label);
    setModuleName(doc, kind, "  教育经历  ");
    const restored = parseResumeJson(JSON.stringify(doc));
    assert.equal(moduleName(restored, kind), "教育经历");
    assert.deepEqual(orderedModuleTargets(restored), order);
    assert.deepEqual(restored.hiddenModules, doc.hiddenModules);
    setModuleName(doc, kind, label);
    assert.equal(moduleName(doc, kind), label);
    assert.equal(doc.moduleNames, undefined);
  }
});

test("Imports reject invalid built-in section names and unknown keys", () => {
  for (const moduleNames of [
    null,
    [],
    { other: "Name" },
    { edu: "  " },
    { base: 12 },
    { work: "line\nbreak" },
  ])
    assert.throws(() =>
      parseResumeJson(JSON.stringify({ ...fresh(), moduleNames })),
    );
});

test("Full dates round-trip alongside month-only values and respect leap years", () => {
  const doc = fresh();
  doc.base.birth = "2000-02-29";
  doc.base.workStart = "2020-03-01";
  doc.honors[0].date = "2024-02-29";
  doc.edu[0].start = "2024-02-29";
  doc.edu[0].end = "2024-02";
  doc.edu[0].ongoing = false;
  assert.deepEqual(parseResumeJson(JSON.stringify(doc)), doc);
  assert.equal(formatRange(doc.edu[0]), "2024.2.29 - 2024.2");
  assert.equal(formatBirth(doc.base.birth), "2000年2月29日");
  assert.equal(ageFrom("2000-04-18", new Date(2026, 3, 17)), 25);
  assert.equal(ageFrom("2000-04-18", new Date(2026, 3, 18)), 26);
  doc.edu[0].end = "2024-02-28";
  assert.throws(() => parseResumeJson(JSON.stringify(doc)), /cannot precede/);
  doc.edu[0].end = "2024-02-29";
  for (const date of ["2026-02-29", "2026-04-31", "2026-02-00", "2026-02-32"]) {
    doc.honors[0].date = date;
    assert.throws(() => parseResumeJson(JSON.stringify(doc)));
  }
});
