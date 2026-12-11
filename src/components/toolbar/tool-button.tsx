import type { ComponentChildren, ComponentProps } from "preact";

import { Button } from "@/components/ui/button";

export interface ToolButtonProps extends ComponentProps<typeof Button> {
  icon: ComponentChildren;
  label: string;
}

export function ToolButton({ icon, label, ...props }: ToolButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground hover:text-primary text-xs font-normal"
      {...props}
    >
      {icon}
      {label}
    </Button>
  );
}
