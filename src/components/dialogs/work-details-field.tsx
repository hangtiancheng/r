import { PlusIcon, Trash2Icon } from "lucide-react";

import { MarkdownField } from "@/components/controls/markdown-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { newWorkDetail } from "@/lib/factories";
import type { WorkDetail } from "@/lib/types";

export interface WorkDetailsFieldProps {
  details: WorkDetail[];
  onChange: (details: WorkDetail[]) => void;
}

export function WorkDetailsField({ details, onChange }: WorkDetailsFieldProps) {
  const patch = (id: string, value: Partial<WorkDetail>) =>
    onChange(details.map((d) => (d.id === id ? { ...d, ...value } : d)));

  return (
    <Field>
      <FieldLabel>Work details</FieldLabel>
      <FieldGroup className="gap-2">
        {details.map((detail, index) => (
          <Card key={detail.id} size="sm">
            <CardHeader>
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Project {index + 1}
              </CardTitle>
              <CardAction>
                <Button
                  variant="destructive"
                  size="icon-xs"
                  aria-label="Delete project"
                  onClick={() =>
                    onChange(details.filter((d) => d.id !== detail.id))
                  }
                >
                  <Trash2Icon />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-2">
                <Input
                  aria-label="Work detail title"
                  value={detail.title}
                  placeholder="Work details"
                  onChange={(e) => patch(detail.id, { title: e.target.value })}
                />
                <MarkdownField
                  label="Work details"
                  value={detail.content}
                  height={180}
                  placeholder="Write in Markdown"
                  onChange={(content) => patch(detail.id, { content })}
                />
              </FieldGroup>
            </CardContent>
          </Card>
        ))}
        <Button
          variant="outline"
          size="xs"
          className="w-fit"
          onClick={() => onChange([...details, newWorkDetail()])}
        >
          <PlusIcon data-icon="inline-start" />
          Add a project
        </Button>
      </FieldGroup>
    </Field>
  );
}
