import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";
export interface OptionsSelectProps {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function OptionsSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
  className,
}: OptionsSelectProps) {
  return (
    <Listbox value={value} onChange={onChange}>
      <ListboxButton
        role="combobox"
        aria-label={label}
        className={cn(
          "flex h-8 w-full items-center justify-between rounded-lg border border-input px-3 text-sm",
          className,
        )}
      >
        <span data-slot="select-value">
          {options.find((o) => o.value === value)?.label ?? placeholder}
        </span>
        <ChevronDown className="size-4" />
      </ListboxButton>
      <ListboxOptions
        anchor="bottom start"
        className="z-[60] max-h-64 w-(--button-width) rounded-xl border bg-card p-1 shadow-xl [--anchor-gap:4px]"
      >
        {options.map((o) => (
          <ListboxOption
            key={o.value}
            value={o.value}
            className="cursor-pointer rounded-lg px-2 py-1 text-sm data-focus:bg-accent data-selected:text-primary"
          >
            {o.label}
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
}
