import { RequiredIndicator } from "@/components/controls/required-indicator";
import { DateRangeField } from "@/components/controls/date-range-field";
import { MarkdownField } from "@/components/controls/markdown-field";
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
import { newProjectItem } from "@/lib/factories";
import type { ProjectItem } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface ProjectDialogProps {
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ProjectItem[];
  onChange: (items: ProjectItem[]) => void;
  report: ValidationReport;
}

export function ProjectDialog({
  onConfirm,
  open,
  onOpenChange,
  items,
  onChange,
  report,
}: ProjectDialogProps) {
  const list = entryListActions(items, onChange);
  return (
    <ModuleDialog
      onConfirm={onConfirm}
      open={open}
      onOpenChange={onOpenChange}
      title="Projects"
    >
      {items.length === 0 && (
        <EntryEmpty
          title="No projects yet"
          description="Add a project, describe your role, and format the details in Markdown."
          addLabel="Add a project"
          onAdd={() => list.add(newProjectItem())}
        />
      )}
      {items.map((item, i) => {
        const startError = issueFor(report, `project:${item.id}:start`);
        const endError = issueFor(report, `project:${item.id}:end`);
        const nameError = issueFor(report, `project:${item.id}:name`);
        const rangeError = startError ?? endError;
        return (
          <EntryCard
            key={item.id}
            title={`Project ${i + 1}`}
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
              <Field data-invalid={!!nameError}>
                <FieldLabel>
                  Project name <RequiredIndicator />
                </FieldLabel>
                <Input
                  aria-label="Project name"
                  value={item.name}
                  placeholder="Project name"
                  aria-invalid={!!nameError}
                  onChange={(e) =>
                    list.update(item.id, { name: e.target.value })
                  }
                />
                <FieldError>{nameError}</FieldError>
              </Field>
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Input
                  aria-label="Role"
                  value={item.duty}
                  placeholder="Full-stack developer"
                  onChange={(e) =>
                    list.update(item.id, { duty: e.target.value })
                  }
                />
              </Field>
            </FieldGroup>
            <Field>
              <FieldLabel>Project link</FieldLabel>
              <Input
                type="url"
                aria-label="Project link"
                value={item.repo}
                placeholder="https://github.com/..."
                onChange={(e) => list.update(item.id, { repo: e.target.value })}
              />
            </Field>
            <MarkdownField
              label="Project description"
              value={item.content}
              height={220}
              placeholder="Write in Markdown"
              onChange={(content) => list.update(item.id, { content })}
            />
          </EntryCard>
        );
      })}
      {items.length > 0 && (
        <AddEntryButton
          label="Add a project"
          onClick={() => list.add(newProjectItem())}
        />
      )}
    </ModuleDialog>
  );
}
