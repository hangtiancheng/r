import { Suspense, lazy } from "preact/compat";

import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

const MDEditor = lazy(() => import("@uiw/react-md-editor"));

export interface MarkdownFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  height?: number;
  placeholder?: string;
}

export function MarkdownField({
  label,
  value,
  onChange,
  height = 200,
  placeholder,
}: MarkdownFieldProps) {
  return (
    <Field>
      {label && <FieldLabel>{label}</FieldLabel>}
      <Suspense fallback={<Skeleton style={{ height }} />}>
        <MDEditor
          value={value}
          onChange={(next) => onChange(next ?? "")}
          height={height}
          preview="edit"
          hideToolbar
          textareaProps={{ placeholder }}
        />
      </Suspense>
    </Field>
  );
}
