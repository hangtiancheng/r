import type { TargetedEvent } from "preact";
import { useRef } from "preact/hooks";
import type { DropdownProps } from "react-day-picker";
import { cn } from "cn";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// DayPicker reads the selected number from the event's native select target.
function dispatchSelectChange(
  value: number,
  onChange: NonNullable<DropdownProps["onChange"]>,
) {
  const select = document.createElement("select");
  select.add(new Option(String(value), String(value), false, true));
  select.addEventListener(
    "change",
    (event) => onChange(event as TargetedEvent<HTMLSelectElement>),
    { once: true },
  );
  select.dispatchEvent(new Event("change"));
}

export function CalendarDropdown({
  options = [],
  value,
  onChange,
  disabled,
  className,
  ...props
}: DropdownProps) {
  const portalContainer = useRef<HTMLDivElement>(null);
  return (
    <div ref={portalContainer} className="contents">
      <Select<number>
        items={options.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        value={typeof value === "number" ? value : undefined}
        disabled={typeof disabled === "boolean" ? disabled : disabled?.value}
        onValueChange={(next) => {
          if (next != null && onChange) dispatchSelectChange(next, onChange);
        }}
      >
        <SelectTrigger
          size="sm"
          aria-label={props["aria-label"]}
          className={cn("w-auto min-w-16", className)}
        >
          <SelectValue />
        </SelectTrigger>
        {/* Keep option clicks inside the calendar popover in the DOM. */}
        <SelectContent
          container={portalContainer}
          alignItemWithTrigger={false}
          className="max-h-64"
        >
          <SelectGroup>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
