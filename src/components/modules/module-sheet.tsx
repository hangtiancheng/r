import { useSignal } from "@preact/signals";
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
  const open = useSignal(false);
  return (
    <Sheet open={open.value} onOpenChange={(next) => (open.value = next)}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            title="简历模块"
            className={cn(
              "text-muted-foreground hover:text-primary text-xs font-normal max-[360px]:w-7 max-[360px]:gap-0 max-[360px]:px-0!",
              className,
            )}
          />
        }
      >
        <PanelsTopLeftIcon data-icon="inline-start" />
        <span className="max-[360px]:sr-only">模块</span>
      </SheetTrigger>
      <SheetContent side="right" className="w-72 gap-0 p-0 sm:max-w-72">
        <SheetHeader className="px-4 py-3 pr-12">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle>简历模块</SheetTitle>
            <Button
              variant="secondary"
              size="sm"
              className="bg-primary/8 text-primary hover:bg-primary/15 h-8 shrink-0 gap-1.5 rounded-lg px-3"
              onClick={() => {
                open.value = false;
                onAddCustomModule();
              }}
              aria-label="新增自定义模块"
              title="新增自定义模块"
            >
              <PlusIcon className="size-4" />
              新增模块
            </Button>
          </div>
          <SheetDescription>拖动调整顺序，隐藏不会删除数据</SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="p-2">
            <ModuleList
              data={data}
              onOpen={(target) => {
                open.value = false;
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
