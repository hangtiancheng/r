import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";

export interface ModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  titleAction?: ReactNode;
  onConfirm: () => void;
  children: ReactNode;
}

export function ModuleDialog({
  open,
  onOpenChange,
  title,
  titleAction,
  onConfirm,
  children,
}: ModuleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-1rem)] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 sm:max-w-200"
      >
        <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-border/60 px-3 py-3 sm:px-5">
          <DialogTitle className="min-w-0 truncate text-lg font-bold">
            {title}
          </DialogTitle>
          {titleAction}
        </DialogHeader>
        <div className="max-h-[min(72dvh,640px)] min-h-0 overflow-y-auto overscroll-contain">
          <FieldGroup className="gap-3 px-3 py-4 sm:px-5">
            {children}
          </FieldGroup>
        </div>
        <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-1.5 border-border/60 bg-transparent px-3 py-3 sm:px-5">
          <DialogClose render={<Button variant="ghost" size="sm" />}>
            Cancel
          </DialogClose>
          <Button size="sm" className="rounded-full" onClick={onConfirm}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
