import { PlusIcon } from "lucide-react";
import { cn } from "cn";

import { ModuleList } from "@/components/modules/module-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ModuleKind, ModuleTarget, ResumeDoc } from "@/lib/types";

export interface ModulePanelProps {
  disabled: boolean;
  data: ResumeDoc;
  onOpen: (target: ModuleTarget) => void;
  onToggleModule: (kind: ModuleKind) => void;
  onToggleItem: (kind: ModuleKind, id: string) => void;
  onToggleCustomModule: (id: string) => void;
  onMoveModule: (activeKey: string, overKey: string) => void;
  onAddCustomModule: () => void;
  className?: string;
}

export function ModulePanel({
  disabled,
  data,
  onOpen,
  onToggleModule,
  onToggleItem,
  onToggleCustomModule,
  onMoveModule,
  onAddCustomModule,
  className,
}: ModulePanelProps) {
  return (
    <Card
      inert={disabled}
      size="sm"
      className={cn(
        "max-h-[calc(100dvh-2rem)] w-72 shrink-0 rounded-2xl shadow-[0_1px_2px_rgba(20,46,77,0.05),0_10px_28px_-14px_rgba(20,46,77,0.18)] print:hidden",
        className,
      )}
    >
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-[13px] font-semibold text-foreground">
          Sections
        </CardTitle>
        <CardAction className="row-span-1 self-center">
          <Button
            variant="secondary"
            size="sm"
            className="h-8 gap-1.5 rounded-lg bg-primary/8 px-3 font-medium text-primary hover:bg-primary/15"
            onClick={onAddCustomModule}
            aria-label="Add custom section"
            title="Add custom section"
          >
            <PlusIcon className="size-4" />
            Add section
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="min-h-0 overflow-y-auto p-1.5">
        <ModuleList
          data={data}
          onOpen={onOpen}
          onToggleModule={onToggleModule}
          onToggleItem={onToggleItem}
          onToggleCustomModule={onToggleCustomModule}
          onMoveModule={onMoveModule}
        />
      </CardContent>
    </Card>
  );
}
