import { observer } from "mobx-react-lite";
import { lazy, Suspense, useRef } from "react";

import { ModulePanel } from "@/components/modules/module-panel";
import { ModuleSheet } from "@/components/modules/module-sheet";
import { ResumePaper } from "@/components/paper/resume-paper";
import { EditTopBar } from "@/components/toolbar/edit-top-bar";
import { ViewToolbar } from "@/components/toolbar/view-toolbar";

import { Skeleton } from "@/components/ui/skeleton";
import { useResumeDoc } from "@/hooks/use-resume-doc";

const EditDialogs = lazy(async () => ({
  default: (await import("@/components/dialogs/edit-dialogs")).EditDialogs,
}));

function WorkspaceSkeleton() {
  return (
    <div className="mx-auto w-full max-w-280 px-3 py-4">
      <Skeleton className="mb-4 h-15 w-full rounded-2xl" />
      <Skeleton className="h-[70dvh] w-full rounded-2xl" />
    </div>
  );
}

export const ResumeWorkspace = observer(function ResumeWorkspace() {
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
    showSignature,
    changeWatermark,
    replacing,
    replaceResume,
    exporting,
    exportPdf,
    downloadJson,
    copyJson,
  } = useResumeDoc();
  const paperRef = useRef<HTMLDivElement>(null);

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
    <div className="workspace min-h-dvh px-2.5 py-2.5 sm:px-6 sm:py-5 print:min-h-0 print:bg-none print:p-0">
      <div
        className={
          editing
            ? "mx-auto w-full max-w-7xl"
            : "mx-auto w-full max-w-5xl print:max-w-none"
        }
      >
        <div className="flex items-start gap-5">
          <main className="min-w-0 flex-1">
            <div
              inert={replacing || saving}
              className="sticky top-1.5 z-20 mb-3 sm:top-3 sm:mb-6 print:hidden [@media(max-height:400px)]:static"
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
                  onExportPdf={() => void exportPdf(paperRef.current)}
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
          </main>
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
              className="sticky top-3 hidden xl:flex print:hidden"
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
});
