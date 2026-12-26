import { RequiredIndicator } from "@/components/controls/required-indicator";
import { MonthPicker } from "@/components/controls/month-picker";
import { AddEntryButton } from "@/components/dialogs/add-entry-button";
import { EntryCard } from "@/components/dialogs/entry-card";
import { EntryEmpty } from "@/components/dialogs/entry-empty";
import { ModuleDialog } from "@/components/dialogs/module-dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { entryListActions } from "@/lib/entry-list";
import { newHonorItem } from "@/lib/factories";
import type { HonorItem } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface HonorDialogProps {
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: HonorItem[];
  onChange: (items: HonorItem[]) => void;
  report: ValidationReport;
}

export function HonorDialog({
  onConfirm,
  open,
  onOpenChange,
  items,
  onChange,
  report,
}: HonorDialogProps) {
  const list = entryListActions(items, onChange);
  return (
    <ModuleDialog
      onConfirm={onConfirm}
      open={open}
      onOpenChange={onOpenChange}
      title="Awards"
    >
      {items.length === 0 && (
        <EntryEmpty
          title="No awards yet"
          description="Add an award, the issuing organization, and the date."
          addLabel="Add an award"
          onAdd={() => list.add(newHonorItem())}
        />
      )}
      {items.map((item, i) => {
        const nameError = issueFor(report, `honor:${item.id}:name`);
        const dateError = issueFor(report, `honor:${item.id}:date`);
        return (
          <EntryCard
            key={item.id}
            title={`Award ${i + 1}`}
            hidden={item.hidden}
            onToggleHidden={() => list.toggleHidden(item.id)}
            onDelete={() => list.remove(item.id)}
          >
            <FieldGroup className="gap-3 sm:grid sm:grid-cols-2">
              <Field data-invalid={!!nameError}>
                <FieldLabel>
                  Name <RequiredIndicator />
                </FieldLabel>
                <Input
                  aria-label="Award name"
                  value={item.name}
                  placeholder="Award name"
                  aria-invalid={!!nameError}
                  onChange={(e) =>
                    list.update(item.id, { name: e.target.value })
                  }
                />
                <FieldError>{nameError}</FieldError>
              </Field>
              <Field>
                <FieldLabel>Issuer</FieldLabel>
                <Input
                  aria-label="Issuer"
                  value={item.issuer}
                  placeholder="Issuer"
                  onChange={(e) =>
                    list.update(item.id, { issuer: e.target.value })
                  }
                />
              </Field>
              <Field data-invalid={!!dateError}>
                <FieldLabel>Award date</FieldLabel>
                <MonthPicker
                  aria-label="Award date"
                  value={item.date}
                  onChange={(date) => list.update(item.id, { date })}
                  className="w-full"
                />
                <FieldError>{dateError}</FieldError>
              </Field>
            </FieldGroup>
          </EntryCard>
        );
      })}
      {items.length > 0 && (
        <AddEntryButton
          label="Add an award"
          onClick={() => list.add(newHonorItem())}
        />
      )}
    </ModuleDialog>
  );
}
