import { Switch as Toggle } from "@headlessui/react";
import { cn } from "cn";
export function Switch({
  onCheckedChange,
  size,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "onChange" | "value"> & {
  checked: boolean;
  size?: "sm";
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <Toggle
      {...props}
      onChange={onCheckedChange}
      data-slot="switch"
      className={cn(
        "group inline-flex shrink-0 items-center rounded-full bg-muted-foreground/45 p-0.5 transition-colors disabled:opacity-50 data-checked:bg-primary",
        size === "sm" ? "h-4 w-7" : "h-5 w-9",
        className,
      )}
    >
      <span className="aspect-square h-full rounded-full bg-white shadow-sm transition-transform group-data-checked:translate-x-full" />
    </Toggle>
  );
}
