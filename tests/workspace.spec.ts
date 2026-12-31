import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import seed from "../src/data/default-resume.json" with { type: "json" };

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function openModule(page: Page, name: string) {
  await button(page, "Sections").tap();
  await page
    .getByRole("dialog")
    .getByRole("button", { name, exact: true })
    .click();
  return page.locator('[data-slot="dialog-content"]');
}

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(button(page, "Edit")).toBeVisible();
});

test("English controls preserve Chinese resume values and headings", async ({
  page,
}) => {
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const paper = page.locator('[lang="zh-CN"]');
  await expect(paper.getByText("教育经历", { exact: true })).toBeVisible();
  await button(page, "Edit").tap();
  const dialog = await openModule(page, "Personal details");
  await expect(
    dialog.getByRole("button", { name: "Male", exact: true }),
  ).toBeVisible();
  await expect(
    dialog
      .getByRole("combobox", { name: "Highest degree" })
      .locator('[data-slot="select-value"]'),
  ).toHaveText("Master’s");
  await expect(
    dialog.getByRole("button", { name: "Choose birth date" }),
  ).toHaveText(
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(seed.base.birth + "-01")),
  );
  await dialog.getByRole("button", { name: "Female" }).click();
  await button(page, "Apply").click();
  await expect(paper.getByText("女", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await button(page, "Download draft JSON").click();
  const draft = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  expect(draft.base).toEqual({ ...seed.base, gender: "女" });
});

test("All sections are accessible in portrait and landscape and Cancel discards edits", async ({
  page,
}) => {
  await button(page, "Edit").tap();
  for (const [width, height] of [
    [320, 568],
    [667, 320],
  ]) {
    await page.setViewportSize({ width, height });
    for (const name of [
      "Personal details",
      ...Object.values(seed.moduleNames),
      ...seed.customModules.map((m) => m.name),
    ]) {
      const dialog = await openModule(page, name);
      await expect(
        dialog.getByRole("button", { name: "Apply" }),
      ).toBeInViewport({ ratio: 1 });
      await expect(dialog).toBeInViewport({ ratio: 0.99 });
      if (name === "Personal details") {
        await page.locator("#base-name").fill("Temporary name");
        await page.getByLabel("Choose birth date", { exact: true }).click();
        await button(page, "Clear date").click();
      }
      await dialog.getByRole("button", { name: "Cancel" }).click();
      await expect(page.locator("section h1").first()).toHaveText(
        seed.base.name,
      );
    }
  }
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
});

test("Saved changes survive reload and conflicting drafts remain available", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await other.goto("./");
  await button(other, "Edit").click();
  await other.getByLabel("Resume title").fill("Backup");
  await button(page, "Edit").click();
  const dialog = await openModule(page, "Personal details");
  await page.locator("#base-name").fill("Saved");
  await dialog.getByRole("button", { name: "Apply" }).click();
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
  await page.reload();
  await expect(page.locator("section h1").first()).toHaveText("Saved");
  await button(other, "Save").click();
  await expect(other.getByText("Save failed", { exact: true })).toBeVisible();
  const download = other.waitForEvent("download");
  await button(other, "Download draft JSON").click();
  expect(
    JSON.parse(await readFile(await (await download).path(), "utf8")).title,
  ).toBe("Backup");
});

test("PDF page image stays identical across preview watermarks and themes", async ({
  page,
}) => {
  async function exportImage() {
    const download = page.waitForEvent("download");
    await button(page, "Export").click();
    const pdf = await readFile(await (await download).path());
    // Compare the embedded page without the PDF timestamp and document ID.
    const image = pdf.indexOf("/Subtype /Image");
    expect(image).toBeGreaterThan(0);
    const end = pdf.indexOf("endstream", image);
    expect(end).toBeGreaterThan(image);
    return pdf.subarray(image, end);
  }

  await page.emulateMedia({ colorScheme: "light" });
  const light = await exportImage();
  await page.getByRole("switch", { name: "Watermark" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  const dark = await exportImage();
  expect(dark.equals(light)).toBe(true);
});

test("Validate imports, wrap long text, export a PDF in dark mode, and reset", async ({
  page,
}) => {
  const upload = (doc: unknown) =>
    page.locator('input[accept*="json"]').setInputFiles({
      name: "test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(doc)),
    });
  await upload({ title: "x" });
  await expect(page.getByText("Import failed", { exact: true })).toBeVisible();
  await expect(page.locator("section h1").first()).toHaveText(seed.base.name);
  const doc = structuredClone(seed);
  doc.base.name = "Imported";
  doc.base.email = "x".repeat(150) + "@example.org";
  doc.edu[0].school = "A".repeat(130);
  doc.customModules[0].content =
    "[link](https://example.org/)\n\n" + "- long content\n".repeat(145);
  page.once("dialog", (dialog) => dialog.accept());
  await upload(doc);
  await expect(page.locator("section h1").first()).toHaveText("Imported");
  for (const width of [1440, 768, 640, 375, 320]) {
    await page.setViewportSize({ width, height: 600 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("section")].every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
      ),
    ).toBe(true);
  }
  await page.getByRole("switch", { name: "Watermark" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  const download = page.waitForEvent("download");
  await button(page, "Export").click();
  const pdf = await readFile(await (await download).path(), "latin1");
  expect(pdf.startsWith("%PDF-")).toBe(true);
  expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBeGreaterThan(1);
  expect(pdf).toContain("https://example.org/");
  await button(page, "More").click();
  await page.getByText("Reset to default").click();
  await button(page, "Reset").click();
  await expect(page.locator("section h1").first()).toHaveText(seed.base.name);
});

test("Hide, restore, and delete a custom section with CJK Markdown", async ({
  page,
}) => {
  await button(page, "Edit").click();
  await button(page, "Sections").click();
  await button(page, "Add custom section").click();
  await button(page, "Apply").click();
  await expect(page.getByText("Enter a section name.")).toBeVisible();
  await page.getByLabel("Section name").fill("测试模块");
  await page.getByLabel("Section content").fill("**本地内容**");
  await button(page, "Apply").click();
  const content = page
    .locator("section strong")
    .filter({ hasText: "本地内容" });
  await expect(content).toBeVisible();
  await button(page, "Sections").click();
  await page.getByRole("switch", { name: "Hide 测试模块" }).click();
  await expect(content).toHaveCount(0);
  await page.getByRole("switch", { name: "Show 测试模块" }).click();
  await button(page, "Close").click();
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
  await page.reload();
  await expect(content).toBeVisible();
  await button(page, "Edit").click();
  await openModule(page, "测试模块");
  await button(page, "Delete section").click();
  await expect(content).toHaveCount(0);
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
});

test("Rename an existing section, cancel edits, save, and restore its English default", async ({
  page,
}) => {
  const heading = (name: string) =>
    page.getByRole("heading", { name, exact: true, level: 2 });
  await button(page, "Edit").click();
  const dialog = await openModule(page, seed.moduleNames.edu);
  const input = dialog.getByLabel("Section name");
  await expect(input).toHaveValue(seed.moduleNames.edu);
  await input.fill("   ");
  await button(page, "Apply").click();
  await expect(dialog.getByText("Enter a section name.")).toBeVisible();
  await button(page, "Use default").click();
  await expect(input).toHaveValue("Education");
  await button(page, "Apply").click();
  await expect(heading("Education")).toBeVisible();
  await openModule(page, "Education");
  await input.fill("  学习经历  ");
  await button(page, "Apply").click();
  await expect(heading("学习经历")).toBeVisible();
  await openModule(page, "学习经历");
  await input.fill("Discard this");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(heading("学习经历")).toBeVisible();
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
  await page.reload();
  await expect(heading("学习经历")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await button(page, "Edit").click();
  await expect(button(page, "学习经历")).toBeVisible();
  await expect(
    page.getByRole("switch", { name: "Hide 学习经历" }),
  ).toBeVisible();
  await button(page, "学习经历").click();
  await button(page, "Use default").click();
  await button(page, "Apply").click();
  await expect(button(page, "Education")).toBeVisible();
  await expect(heading("Education")).toBeVisible();
});

test("Personal details keeps the person's name and only shows an explicit heading", async ({
  page,
}) => {
  const heading = page.locator("section h2").filter({ hasText: "Profile" });
  await button(page, "Edit").click();
  await openModule(page, "Personal details");
  await page.getByLabel("Section name").fill("Profile");
  await button(page, "Apply").click();
  await expect(heading).toBeVisible();
  await expect(page.locator("section h1").first()).toHaveText(seed.base.name);
  await openModule(page, "Profile");
  await button(page, "Use default").click();
  await button(page, "Apply").click();
  await expect(heading).toHaveCount(0);
  await expect(
    page.locator("section h2").filter({ hasText: "Personal details" }),
  ).toHaveCount(0);
  await expect(page.locator("section h1").first()).toHaveText(seed.base.name);
});

test("Keyboard selection in a listbox stays in the draft until Save", async ({
  page,
}) => {
  await button(page, "Edit").click();
  const dialog = await openModule(page, "Personal details");
  const degree = dialog.getByRole("combobox", { name: "Highest degree" });
  await degree.press("Space");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(degree).toHaveText("Associate");
  await expect(degree).toBeFocused();
  await button(page, "Apply").click();
  const paper = page.locator('[lang="zh-CN"]');
  await expect(paper.locator("section").first()).toContainText("大专");
  await button(page, "Cancel").click();
  await expect(paper.locator("section").first()).toContainText(
    seed.base.degree,
  );
});

test("Mobile toolbar actions fit on screen in view and edit modes", async ({
  page,
}) => {
  for (const editing of [false, true]) {
    if (editing) await button(page, "Edit").tap();
    for (const width of [320, 375, 430, 667]) {
      await page.setViewportSize({ width, height: width === 667 ? 320 : 720 });
      const toolbar = page.locator(".toolbar");
      expect(
        await toolbar.evaluate((el) => {
          const bounds = el.getBoundingClientRect();
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            [...el.querySelectorAll("button")].every((button) => {
              const rect = button.getBoundingClientRect();
              return (
                !rect.width ||
                (rect.left >= bounds.left &&
                  rect.right <= bounds.right &&
                  rect.bottom <= bounds.bottom)
              );
            })
          );
        }),
      ).toBe(true);
    }
  }
});

test("A project start day is displayed, saved and selected after reload", async ({
  page,
}) => {
  await button(page, "Edit").tap();
  const dialog = await openModule(page, seed.moduleNames.project);
  const start = dialog.getByRole("button", { name: "Start date" }).first();
  await start.click();
  await expect(page.locator("button[data-selected-single=true]")).toHaveCount(
    0,
  );
  const day = page.locator("button[data-day]").filter({ hasText: /^17$/ });
  await day.click({ timeout: 5000 });
  await expect(start).toHaveText("Feb 17, 2026");
  await button(page, "Apply").click();
  await button(page, "Save").click();
  await expect(button(page, "Edit")).toBeVisible();
  await page.reload();
  await expect(page.locator('[lang="zh-CN"]')).toContainText(
    "2026.2.17 - 至今",
  );
  await button(page, "Edit").tap();
  await openModule(page, seed.moduleNames.project);
  await expect(start).toHaveText("Feb 17, 2026");
  await start.click();
  await expect(page.locator("button[data-selected-single=true]")).toHaveText(
    "17",
  );
});
