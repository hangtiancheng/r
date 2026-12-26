import { useState } from "react";
import { enUS } from "react-day-picker/locale";
import { addYears, endOfYear, format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";

import { CalendarDropdown } from "@/components/controls/calendar-dropdown";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface MonthPickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxDate?: Date;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

const MONTH_RE = /^([1-9]\d{3})-(0[1-9]|1[0-2])$/;

function parseMonth(value: string): Date | undefined {
  const match = MONTH_RE.exec(value);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, 1);
}

export function MonthPicker({
  value,
  onChange,
  placeholder = "Select",
  disabled,
  className,
  maxDate,
  ...props
}: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseMonth(value);
  const endMonth = maxDate ?? addYears(endOfYear(new Date()), 5);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              "justify-start font-normal",
              !selected && "text-muted-foreground",
              className,
            )}
            {...props}
          />
        }
      >
        <CalendarIcon
          data-icon="inline-start"
          className="text-muted-foreground"
        />
        {selected ? format(selected, "MMM yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="max-h-(--available-height) w-auto overflow-y-auto p-0"
      >
        <Calendar
          mode="single"
          locale={enUS}
          selected={selected}
          defaultMonth={selected}
          disabled={maxDate ? { after: maxDate } : undefined}
          endMonth={endMonth}
          captionLayout="dropdown"
          components={{ Dropdown: CalendarDropdown }}
          onSelect={(date) => {
            if (date) onChange(format(date, "yyyy-MM"));
            setOpen(false);
          }}
        />
        {value && (
          <Button
            className="w-full"
            variant="ghost"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            Clear month
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
