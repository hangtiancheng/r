import { useEffect, useState } from "react";
import { Trash2Icon } from "lucide-react";

import { MarkdownField } from "@/components/controls/markdown-field";
import { RequiredIndicator } from "@/components/controls/required-indicator";
import { ModuleDialog } from "@/components/dialogs/module-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { CustomModule } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface CustomModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  module: CustomModule | undefined;
  onChange: (patch: Partial<CustomModule>) => void;
  onRemove?: () => void;
  onConfirm: () => void;
  report: ValidationReport;
}

export function CustomModuleDialog({
  open,
  onOpenChange,
  title = "Custom section",
  module,
  onChange,
  onRemove,
  onConfirm,
  report,
}: CustomModuleDialogProps) {
  const [showNameError, setShowNameError] = useState(false);
  useEffect(() => {
    if (open) setShowNameError(false);
  }, [open, module?.id]);
  if (!module) return null;
  const nameError =
    issueFor(report, `custom:${module.id}:name`) ??
    (showNameError && !module.name.trim()
      ? "Enter a section name."
      : undefined);
  const handleConfirm = () => {
    if (!module.name.trim()) {
      setShowNameError(true);
      return;
    }
    onConfirm();
  };
  return (
    <ModuleDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      onConfirm={handleConfirm}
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
      <FieldGroup>
        <Field data-invalid={!!nameError}>
          <FieldLabel>
            Section name <RequiredIndicator />
          </FieldLabel>
          <Input
            value={module.name}
            placeholder="Enter a section name"
            aria-label="Section name"
            aria-invalid={!!nameError}
            onChange={(e) => {
              setShowNameError(false);
              onChange({ name: e.target.value });
            }}
          />
          <FieldError>{nameError}</FieldError>
        </Field>
        <MarkdownField
          label="Section content"
          value={module.content}
          height={400}
          placeholder="Write in Markdown"
          onChange={(content) => onChange({ content })}
        />
      </FieldGroup>
    </ModuleDialog>
  );
}
