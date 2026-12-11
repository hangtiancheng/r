import { useSignal, type ReadonlySignal } from "@preact/signals";
import type { RefObject } from "preact";

import { toast } from "@/components/ui/toast";
import {
  copyResumeJson,
  downloadResumeJson,
  exportPaperToPdf,
  safeFileName,
} from "@/lib/export";
import type { ResumeDoc } from "@/lib/types";

export function useResumeExport(
  data: ReadonlySignal<ResumeDoc | undefined>,
  paperRef: RefObject<HTMLDivElement | null>,
) {
  const exporting = useSignal(false);

  async function exportPdf() {
    const paper = paperRef.current;
    if (!paper || exporting.value) return;
    exporting.value = true;
    const filename = safeFileName(data.value?.title ?? "", "pdf");
    try {
      await exportPaperToPdf(paper, filename);
      toast.add({ title: "PDF 已导出", description: filename });
    } catch {
      toast.add({ title: "PDF 导出失败", type: "error" });
    } finally {
      exporting.value = false;
    }
  }

  function downloadJson() {
    const resume = data.value;
    if (resume) downloadResumeJson(resume);
  }

  async function copyJson() {
    const resume = data.value;
    if (!resume) return;
    try {
      await copyResumeJson(resume);
      toast.add({ title: "简历 JSON 已复制" });
    } catch {
      toast.add({ title: "复制失败", type: "error" });
    }
  }

  return { exporting, exportPdf, downloadJson, copyJson };
}
