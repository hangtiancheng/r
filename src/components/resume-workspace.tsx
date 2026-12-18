import { useRef, useState } from "preact/hooks";

import { EditDialogs } from "@/components/dialogs/edit-dialogs";
import { ModulePanel } from "@/components/modules/module-panel";
import { ModuleSheet } from "@/components/modules/module-sheet";
import { ResumePaper } from "@/components/paper/resume-paper";
import { EditTopBar } from "@/components/toolbar/edit-top-bar";
import { ViewToolbar } from "@/components/toolbar/view-toolbar";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useResumeDoc } from "@/hooks/use-resume-doc";
import { useResumeExport } from "@/hooks/use-resume-export";
import { resetResume, saveResume } from "@/lib/db";
import { parseResumeJson } from "@/lib/import";

function WorkspaceSkeleton() {
  return (
    <div className="mx-auto w-full max-w-280 px-3 py-4">
      <Skeleton className="h-10 w-full rounded-t-xl" />
      <Skeleton className="h-[70dvh] w-full rounded-b-xl" />
    </div>
  );
}

export function ResumeWorkspace() {
  const {
    data: resumeData,
    draft: resumeDraft,
    saving,
    report,
    dialog,
    setDialog,
    patchDraft,
    toggleModule,
    toggleItem,
    toggleCustomModule,
    moveModule,
    pendingModule,
    addCustomModule,
    patchPendingModule,
    commitPendingModule,
    discardPendingModule,
    removeCustomModule,
    startEdit,
    cancelEdit,
    saveEdit,
  } = useResumeDoc();
  const [showSignature, setShowSignature] = useState(() => {
    try {
      return localStorage.getItem("resume-watermark") !== "blind";
    } catch {
      return true;
    }
  });

  function changeWatermark(visible: boolean) {
    setShowSignature(visible);
    try {
      localStorage.setItem("resume-watermark", visible ? "signature" : "blind");
    } catch {
      // The preference still applies when storage is unavailable.
    }
  }

  const paperRef = useRef<HTMLDivElement>(null);
  const { exporting, exportPdf, downloadJson, copyJson } = useResumeExport(
    resumeData,
    paperRef,
  );

  async function resetDefaults() {
    await resetResume();
    cancelEdit();
    toast.add({ title: "已恢复默认简历" });
  }

  async function importJson(file: File) {
    try {
      const doc = parseResumeJson(await file.text());
      await saveResume(doc);
      cancelEdit();
      toast.add({ title: "简历已导入", description: file.name });
    } catch (err) {
      toast.add({
        title: "导入失败",
        description: err instanceof Error ? err.message : "简历 JSON 不合法",
        type: "error",
      });
    }
  }

  const data = resumeData.value;
  const draft = resumeDraft.value;
  if (!data) {
    return <WorkspaceSkeleton />;
  }

  return (
    <div className="min-h-dvh bg-[radial-gradient(1200px_400px_at_50%_-100px,rgba(15,122,245,0.07),transparent_70%),linear-gradient(180deg,#f7f9fc_0%,#edf1f7_100%)] px-3 py-3 md:py-5 dark:bg-[radial-gradient(1200px_400px_at_50%_-100px,rgba(77,157,255,0.09),transparent_70%),linear-gradient(180deg,#171b20_0%,#12161b_100%)] print:min-h-0 print:bg-none print:p-0">
      <div className="mx-auto w-full max-w-280 print:max-w-none">
        <div className="flex items-start gap-3">
          <Card className="min-w-0 flex-1 gap-0 rounded-xl py-0 shadow-[0_1px_2px_rgba(20,46,77,0.05),0_16px_40px_-16px_rgba(20,46,77,0.20)] print:rounded-none print:bg-white print:shadow-none print:ring-0">
            <div className="print:hidden">
              {draft ? (
                <EditTopBar
                  title={draft.title}
                  saving={saving}
                  onTitleChange={(title) =>
                    patchDraft((d) => {
                      d.title = title;
                    })
                  }
                  onCancel={cancelEdit}
                  onSave={() => void saveEdit()}
                  actions={
                    <ModuleSheet
                      data={draft}
                      onOpen={setDialog}
                      onToggleModule={toggleModule}
                      onToggleItem={toggleItem}
                      onToggleCustomModule={toggleCustomModule}
                      onMoveModule={moveModule}
                      onAddCustomModule={addCustomModule}
                      className="xl:hidden"
                    />
                  }
                />
              ) : (
                <ViewToolbar
                  title={data.title}
                  showSignature={showSignature}
                  onWatermarkChange={changeWatermark}
                  exporting={exporting}
                  onEdit={startEdit}
                  onExportPdf={() => void exportPdf()}
                  onDownloadJson={downloadJson}
                  onCopyJson={() => void copyJson()}
                  onImportJson={(file) => void importJson(file)}
                  onReset={() => void resetDefaults()}
                />
              )}
            </div>
            <ResumePaper
              paperRef={paperRef}
              showSignature={showSignature}
              data={data}
              editing={!!draft}
              onOpen={setDialog}
            />
          </Card>
          {draft && (
            <ModulePanel
              data={draft}
              onOpen={setDialog}
              onToggleModule={toggleModule}
              onToggleItem={toggleItem}
              onToggleCustomModule={toggleCustomModule}
              onMoveModule={moveModule}
              onAddCustomModule={addCustomModule}
              className="sticky top-4 hidden xl:flex"
            />
          )}
        </div>
      </div>
      {draft && (
        <EditDialogs
          dialog={dialog}
          setDialog={setDialog}
          draft={draft}
          report={report}
          patchDraft={patchDraft}
          pendingModule={pendingModule}
          onPatchPendingModule={patchPendingModule}
          onCommitPendingModule={commitPendingModule}
          onDiscardPendingModule={discardPendingModule}
          onRemoveCustomModule={removeCustomModule}
        />
      )}
    </div>
  );
}
