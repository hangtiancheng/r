import { lazy, Suspense, useCallback, useRef, useState } from "react";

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
import { DEFAULT_RESUME } from "@/lib/default-resume";
import { RevisionConflict, saveResume } from "@/lib/db";
import { parseResumeJson } from "@/lib/import";

const EditDialogs = lazy(async () => ({
  default: (await import("@/components/dialogs/edit-dialogs")).EditDialogs,
}));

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
    loadFailed,
    data,
    draft,
    editing,
    saving,
    showErrors,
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
    data,
    paperRef,
  );

  const [replacing, setReplacing] = useState(false);
  const replaceResume = useCallback(
    async (file?: File) => {
      if (!data || replacing || editing) return;
      setReplacing(true);
      try {
        const next = file ? parseResumeJson(await file.text()) : DEFAULT_RESUME;
        if (
          file &&
          !window.confirm("Replace your saved resume with the imported file?")
        )
          return;
        await saveResume(next, data.updatedAt);
        toast.add({
          title: file ? "Resume imported" : "Default resume restored",
          description: file?.name,
        });
      } catch (error) {
        toast.add({
          title: file ? "Import failed" : "Reset failed",
          type: "error",
          description:
            error instanceof RevisionConflict
              ? "The resume changed in another tab. Review it and try again."
              : error instanceof Error
                ? error.message
                : "Check your browser storage settings.",
        });
      } finally {
        setReplacing(false);
      }
    },
    [data, replacing, editing],
  );

  if (loadFailed && !draft)
    return (
      <main role="alert" className="mx-auto max-w-lg p-6">
        Unable to load your resume. Check that your browser allows IndexedDB and
        that the saved data matches the resume schema.
        <button
          className="ml-2 text-primary underline"
          onClick={() => location.reload()}
        >
          Reload
        </button>
      </main>
    );
  if (!data) {
    return <WorkspaceSkeleton />;
  }

  return (
    <div className="min-h-dvh bg-[radial-gradient(1200px_400px_at_50%_-100px,rgba(15,122,245,0.07),transparent_70%),linear-gradient(180deg,#f7f9fc_0%,#edf1f7_100%)] px-3 py-3 md:py-5 dark:bg-[radial-gradient(1200px_400px_at_50%_-100px,rgba(77,157,255,0.09),transparent_70%),linear-gradient(180deg,#171b20_0%,#12161b_100%)] print:min-h-0 print:bg-none print:p-0">
      <div className="mx-auto w-full max-w-280 print:max-w-none">
        <div className="flex items-start gap-3">
          <Card className="min-w-0 flex-1 gap-0 overflow-clip rounded-xl py-0 shadow-[0_1px_2px_rgba(20,46,77,0.05),0_16px_40px_-16px_rgba(20,46,77,0.20)] print:rounded-none print:bg-white print:shadow-none print:ring-0">
            <div
              inert={replacing || saving}
              className="sticky top-0 z-20 print:hidden [@media(max-height:400px)]:static"
            >
              {editing && draft ? (
                <EditTopBar
                  title={draft.title}
                  saving={saving}
                  onTitleChange={(title) =>
                    patchDraft((d) => {
                      d.title = title;
                    })
                  }
                  onBackup={downloadJson}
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
                  onImportJson={(file) => void replaceResume(file)}
                  onReset={() => void replaceResume()}
                />
              )}
            </div>
            <ResumePaper
              ref={paperRef}
              showSignature={showSignature}
              data={data}
              editing={editing && !saving}
              onOpen={setDialog}
            />
          </Card>
          {editing && draft && (
            <ModulePanel
              disabled={saving}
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
      {editing && draft && (
        <Suspense fallback={null}>
          <EditDialogs
            dialog={dialog}
            setDialog={setDialog}
            draft={draft}
            showErrors={showErrors}
            patchDraft={patchDraft}
            pendingModule={pendingModule}
            onPatchPendingModule={patchPendingModule}
            onCommitPendingModule={commitPendingModule}
            onDiscardPendingModule={discardPendingModule}
            onRemoveCustomModule={removeCustomModule}
          />
        </Suspense>
      )}
    </div>
  );
}
