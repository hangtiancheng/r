import { RequiredIndicator } from "@/components/controls/required-indicator";
import { DateRangeField } from "@/components/controls/date-range-field";
import { OptionsSelect } from "@/components/controls/options-select";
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
import { newEduItem } from "@/lib/factories";
import { DEGREES } from "@/lib/format";
import type { EduItem } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface EduDialogProps {
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: EduItem[];
  onChange: (items: EduItem[]) => void;
  report: ValidationReport;
}

export function EduDialog({
  onConfirm,
  open,
  onOpenChange,
  items,
  onChange,
  report,
}: EduDialogProps) {
  const list = entryListActions(items, onChange);
  return (
    <ModuleDialog
      onConfirm={onConfirm}
      open={open}
      onOpenChange={onOpenChange}
      title="Education"
    >
      {items.length === 0 && (
        <EntryEmpty
          title="No education entries yet"
          description="Add your school, degree, and field of study."
          addLabel="Add education"
          onAdd={() => list.add(newEduItem())}
        />
      )}
      {items.map((item, i) => {
        const startError = issueFor(report, `edu:${item.id}:start`);
        const endError = issueFor(report, `edu:${item.id}:end`);
        const schoolError = issueFor(report, `edu:${item.id}:school`);
        const rangeError = startError ?? endError;
        return (
          <EntryCard
            key={item.id}
            title={`Education ${i + 1}`}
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
              <Field>
                <FieldLabel>Degree</FieldLabel>
                <OptionsSelect
                  label="Degree"
                  value={item.degree}
                  options={DEGREES}
                  onChange={(degree) => list.update(item.id, { degree })}
                />
              </Field>
              <Field data-invalid={!!schoolError}>
                <FieldLabel>
                  School <RequiredIndicator />
                </FieldLabel>
                <Input
                  aria-label="School"
                  value={item.school}
                  placeholder="School name"
                  aria-invalid={!!schoolError}
                  onChange={(e) =>
                    list.update(item.id, { school: e.target.value })
                  }
                />
                <FieldError>{schoolError}</FieldError>
              </Field>
              <Field>
                <FieldLabel>Field of study</FieldLabel>
                <Input
                  aria-label="Field of study"
                  value={item.major}
                  placeholder="Your major"
                  onChange={(e) =>
                    list.update(item.id, { major: e.target.value })
                  }
                />
              </Field>
              <Field>
                <FieldLabel>GPA</FieldLabel>
                <Input
                  aria-label="GPA"
                  value={item.gpa}
                  placeholder="3.5/4.0"
                  onChange={(e) =>
                    list.update(item.id, { gpa: e.target.value })
                  }
                />
              </Field>
              <Field>
                <FieldLabel>Class rank</FieldLabel>
                <Input
                  aria-label="Class rank"
                  value={item.rank}
                  placeholder="Top 30%"
                  onChange={(e) =>
                    list.update(item.id, { rank: e.target.value })
                  }
                />
              </Field>
            </FieldGroup>
          </EntryCard>
        );
      })}
      {items.length > 0 && (
        <AddEntryButton
          label="Add education"
          onClick={() => list.add(newEduItem())}
        />
      )}
    </ModuleDialog>
  );
}
