import { useState } from "react";
import { PanelsTopLeftIcon, PlusIcon } from "lucide-react";
import { cn } from "cn";

import { ModuleList } from "@/components/modules/module-list";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            title="Sections"
            className={cn(
              "text-xs font-normal text-muted-foreground hover:text-primary",
              className,
            )}
          />
        }
      >
        <PanelsTopLeftIcon data-icon="inline-start" />
        <span>Sections</span>
      </SheetTrigger>
      <SheetContent side="right" className="w-72 gap-0 p-0 sm:max-w-72">
        <SheetHeader className="px-4 py-3 pr-12">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle>Sections</SheetTitle>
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
          <SheetDescription>
            Drag to reorder. Hidden sections stay in your backup.
          </SheetDescription>
        </SheetHeader>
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
      </SheetContent>
    </Sheet>
  );
}
