import { useState } from "react";
import { PanelsTopLeftIcon, PlusIcon } from "lucide-react";
import { cn } from "cn";

import { ModuleList } from "@/components/modules/module-list";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Description,
  DialogBackdrop,
  CloseButton,
} from "@headlessui/react";
import { XIcon } from "lucide-react";
import type { ModuleKind, ModuleTarget, ResumeDoc } from "@/lib/types";

export interface ModuleSheetProps {
  data: ResumeDoc;
  onOpen: (target: ModuleTarget) => void;
  onToggleModule: (kind: ModuleKind) => void;
  onToggleItem: (kind: ModuleKind, id: string) => void;
  onToggleCustomModule: (id: string) => void;
  onMoveModule: (activeKey: string, overKey: string) => void;
  onAddCustomModule: () => void;
  className?: string;
}

export function ModuleSheet({
  data,
  onOpen,
  onToggleModule,
  onToggleItem,
  onToggleCustomModule,
  onMoveModule,
  onAddCustomModule,
  className,
}: ModuleSheetProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="ghost"
        size="sm"
        title="Sections"
        className={cn(
          "text-xs font-normal text-muted-foreground hover:text-primary",
          className,
        )}
      >
        <PanelsTopLeftIcon data-icon="inline-start" />
        <span>Sections</span>
      </Button>
      <Dialog open={open} onClose={setOpen} className="relative z-50">
        <DialogBackdrop className="fixed inset-0 bg-slate-950/40" />
        <DialogPanel className="fixed inset-y-0 right-0 flex w-72 max-w-full flex-col rounded-l-2xl bg-card shadow-xl">
          <CloseButton
            aria-label="Close"
            className="absolute top-2 right-1 grid size-10 place-items-center rounded-lg hover:bg-muted"
          >
            <XIcon className="size-4" />
          </CloseButton>
          <header className="px-4 py-3 pr-12">
            <div className="flex items-center justify-between gap-2">
              <DialogTitle className="font-semibold">Sections</DialogTitle>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 shrink-0 gap-1.5 rounded-lg bg-primary/8 px-3 text-primary hover:bg-primary/15"
                onClick={() => {
                  setOpen(false);
                  onAddCustomModule();
                }}
                aria-label="Add custom section"
                title="Add custom section"
              >
                <PlusIcon className="size-4" />
                Add section
              </Button>
            </div>
            <Description className="mt-2 text-xs text-muted-foreground">
              Drag to reorder. Hidden sections stay in your backup.
            </Description>
          </header>
          <ScrollArea className="min-h-0 flex-1">
            <div className="p-2">
              <ModuleList
                data={data}
                onOpen={(target) => {
                  setOpen(false);
                  onOpen(target);
                }}
                onToggleModule={onToggleModule}
                onToggleItem={onToggleItem}
                onToggleCustomModule={onToggleCustomModule}
                onMoveModule={onMoveModule}
              />
            </div>
          </ScrollArea>
        </DialogPanel>
      </Dialog>
    </>
  );
}
