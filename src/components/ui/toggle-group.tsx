import { createContext, useContext } from "react";
import { Button } from "@headlessui/react";
import { cn } from "cn";
type Selection = { value: string[]; onValueChange: (values: string[]) => void };
const Group = createContext<Selection | null>(null);
export function ToggleGroup({
  value,
  onValueChange,
  ...props
}: Selection & Omit<React.ComponentProps<"div">, "value">) {
  return (
    <Group value={{ value, onValueChange }}>
      <div
        {...props}
        role="group"
        className={cn("flex rounded-lg bg-muted p-0.5", props.className)}
      />
    </Group>
  );
}
export function ToggleGroupItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const group = useContext(Group)!;
  return (
    <Button
      aria-pressed={group.value.includes(value)}
      onClick={() => group.onValueChange([value])}
      className={cn(
        "rounded-md px-2 py-1 text-sm text-muted-foreground aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm",
        className,
      )}
    >
      {children}
    </Button>
  );
}
