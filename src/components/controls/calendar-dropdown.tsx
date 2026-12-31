import { Select } from "@headlessui/react";
import type { DropdownOption } from "react-day-picker";
import { cn } from "cn";
export function CalendarDropdown({
  options = [],
  className,
  ...props
}: { options?: DropdownOption[] } & React.ComponentProps<"select">) {
  return (
    <Select
      {...props}
      className={cn("rounded-md border bg-card p-1 text-sm", className)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
