import { useId } from "react";

import { MonthPicker } from "@/components/controls/month-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";

export interface DateRangeValue {
  start: string;
  end: string;
  ongoing: boolean;
}

export interface DateRangeFieldProps {
  value: DateRangeValue;
  onChange: (patch: Partial<DateRangeValue>) => void;
  maxDate?: Date;
  invalid?: boolean;
}

export function DateRangeField({
  value,
  onChange,
  maxDate,
  invalid,
}: DateRangeFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={invalid}>
      <FieldLabel>Dates</FieldLabel>
      <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto]">
        <MonthPicker
          aria-label="Start month"
          aria-invalid={invalid}
          value={value.start}
          maxDate={maxDate}
          onChange={(start) => onChange({ start })}
          className="w-full min-w-0"
        />
        <span aria-hidden className="hidden text-muted-foreground sm:inline">
          -
        </span>
        <MonthPicker
          aria-label="End month"
          aria-invalid={invalid}
          value={value.end}
          disabled={value.ongoing}
          maxDate={maxDate}
          onChange={(end) => onChange({ end })}
          className="w-full min-w-0"
        />
        <Field orientation="horizontal" className="w-auto gap-1.5">
          <Checkbox
            id={`${id}-ongoing`}
            checked={value.ongoing}
            onCheckedChange={(checked) =>
              onChange({ ongoing: checked === true })
            }
          />
          <FieldLabel htmlFor={`${id}-ongoing`}>Present</FieldLabel>
        </Field>
      </div>
    </Field>
  );
}
