import { parseResumeDate } from "@/lib/dates";
import { enUS } from "react-day-picker/locale";
import { addYears, endOfYear, format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";

import { CalendarDropdown } from "@/components/controls/calendar-dropdown";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxDate?: Date;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Select",
  disabled,
  className,
  maxDate,
  ...props
}: DatePickerProps) {
  const calendarDate = parseResumeDate(value);
  const selected = value.length === 10 ? calendarDate : undefined;
  const endMonth = maxDate ?? addYears(endOfYear(new Date()), 5);

  return (
    <Popover className="min-w-0 flex-1">
      {({ close }) => (
        <>
          <PopoverButton
            as={Button}
            variant="outline"
            disabled={disabled}
            className={cn(
              "justify-start font-normal",
              !calendarDate && "text-muted-foreground",
              className,
            )}
            {...props}
          >
            <CalendarIcon
              data-icon="inline-start"
              className="text-muted-foreground"
            />
            {calendarDate
              ? format(calendarDate, selected ? "MMM d, yyyy" : "MMM yyyy")
              : placeholder}
          </PopoverButton>
          <PopoverPanel
            anchor="bottom start"
            className="z-[60] w-auto overflow-y-auto rounded-xl border bg-card p-0 shadow-xl"
          >
            <Calendar
              mode="single"
              required
              locale={enUS}
              selected={selected}
              defaultMonth={calendarDate}
              disabled={maxDate ? { after: maxDate } : undefined}
              endMonth={endMonth}
              captionLayout="dropdown"
              components={{ Dropdown: CalendarDropdown }}
              onSelect={(date) => {
                onChange(format(date, "yyyy-MM-dd"));
                close();
              }}
            />
            {value && (
              <Button
                className="w-full"
                variant="ghost"
                onClick={() => {
                  onChange("");
                  close();
                }}
              >
                Clear date
              </Button>
            )}
          </PopoverPanel>
        </>
      )}
    </Popover>
  );
}
