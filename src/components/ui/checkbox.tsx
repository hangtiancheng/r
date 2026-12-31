import { Checkbox as Check } from "@headlessui/react";
import { CheckIcon } from "lucide-react";
export function Checkbox({
  onCheckedChange,
  ...props
}: {
  checked?: boolean;
  id: string;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <Check
      as="button"
      type="button"
      {...props}
      onChange={onCheckedChange}
      data-slot="checkbox"
      className="group grid size-4 place-items-center rounded border border-input data-checked:bg-primary data-checked:text-primary-foreground"
    >
      <CheckIcon className="invisible size-3 group-data-checked:visible" />
    </Check>
  );
}
