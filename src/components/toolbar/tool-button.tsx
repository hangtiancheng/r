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
      className="text-xs font-normal text-muted-foreground hover:text-primary max-sm:size-7 max-sm:px-0!"
      {...props}
    >
      {icon}
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  );
}
