import { RequiredIndicator } from "@/components/controls/required-indicator";
import { DateRangeField } from "@/components/controls/date-range-field";
import { AddEntryButton } from "@/components/dialogs/add-entry-button";
import { EntryCard } from "@/components/dialogs/entry-card";
import { EntryEmpty } from "@/components/dialogs/entry-empty";
import { ModuleDialog } from "@/components/dialogs/module-dialog";
import { WorkDetailsField } from "@/components/dialogs/work-details-field";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { entryListActions } from "@/lib/entry-list";
import { newWorkItem } from "@/lib/factories";
import type { WorkItem } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface WorkDialogProps {
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: WorkItem[];
  onChange: (items: WorkItem[]) => void;
  report: ValidationReport;
}

export function WorkDialog({
  onConfirm,
  open,
  onOpenChange,
  items,
  onChange,
  report,
}: WorkDialogProps) {
  const list = entryListActions(items, onChange);
  return (
    <ModuleDialog
      onConfirm={onConfirm}
      open={open}
      onOpenChange={onOpenChange}
      title="Work experience"
    >
      {items.length === 0 && (
        <EntryEmpty
          title="No work experience yet"
          description="Add your employer, team, and role. Use bullet points to describe your work."
          addLabel="Add a job"
          onAdd={() => list.add(newWorkItem())}
        />
      )}
      {items.map((item, i) => {
        const startError = issueFor(report, `work:${item.id}:start`);
        const endError = issueFor(report, `work:${item.id}:end`);
        const companyError = issueFor(report, `work:${item.id}:company`);
        const rangeError = startError ?? endError;
        return (
          <EntryCard
            key={item.id}
            title={`Job ${i + 1}`}
            hidden={item.hidden}
            onToggleHidden={() => list.toggleHidden(item.id)}
            onDelete={() => list.remove(item.id)}
          >
            <DateRangeField
              value={item}
              invalid={!!rangeError}
              onChange={(patch) => list.update(item.id, patch)}
            />
            {rangeError && <FieldError>{rangeError}</FieldError>}
            <FieldGroup className="gap-3 sm:grid sm:grid-cols-2">
              <Field data-invalid={!!companyError}>
                <FieldLabel>
                  Company <RequiredIndicator />
                </FieldLabel>
                <Input
                  aria-label="Company"
                  value={item.company}
                  placeholder="Company name"
                  aria-invalid={!!companyError}
                  onChange={(e) =>
                    list.update(item.id, { company: e.target.value })
                  }
                />
                <FieldError>{companyError}</FieldError>
              </Field>
              <Field>
                <FieldLabel>Department</FieldLabel>
                <Input
                  aria-label="Department"
                  value={item.department}
                  placeholder="Department name"
                  onChange={(e) =>
                    list.update(item.id, { department: e.target.value })
                  }
                />
              </Field>
              <Field>
                <FieldLabel>Job title</FieldLabel>
                <Input
                  aria-label="Job title"
                  value={item.position}
                  placeholder="Your role"
                  onChange={(e) =>
                    list.update(item.id, { position: e.target.value })
                  }
                />
              </Field>
            </FieldGroup>
            <WorkDetailsField
              details={item.details}
              onChange={(details) => list.update(item.id, { details })}
            />
          </EntryCard>
        );
      })}
      {items.length > 0 && (
        <AddEntryButton
          label="Add a job"
          onClick={() => list.add(newWorkItem())}
        />
      )}
    </ModuleDialog>
  );
}
