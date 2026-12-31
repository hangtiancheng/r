import { Trash2Icon } from "lucide-react";

import { MarkdownField } from "@/components/controls/markdown-field";
import { ModuleDialog } from "@/components/dialogs/module-dialog";
import { Button } from "@/components/ui/button";
import type { CustomModule } from "@/lib/types";

export interface CustomModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  module: CustomModule | undefined;
  onChange: (patch: Partial<CustomModule>) => void;
  onRemove?: () => void;
  onConfirm: (name: string) => void;
}

export function CustomModuleDialog({
  open,
  onOpenChange,
  title,
  module,
  onChange,
  onRemove,
  onConfirm,
}: CustomModuleDialogProps) {
  if (!module) return null;
  return (
    <ModuleDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      name={module.name}
      onConfirm={onConfirm}
      titleAction={
        onRemove ? (
          <Button
            variant="destructive"
            size="icon"
            className="shrink-0"
            onClick={onRemove}
            aria-label="Delete section"
            title="Delete section"
          >
            <Trash2Icon />
          </Button>
        ) : undefined
      }
    >
      <MarkdownField
        label="Section content"
        value={module.content}
        height={400}
        placeholder="Write in Markdown"
        onChange={(content) => onChange({ content })}
      />
    </ModuleDialog>
  );
}
