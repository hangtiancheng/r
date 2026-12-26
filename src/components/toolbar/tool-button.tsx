import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";

export interface ToolButtonProps extends ComponentProps<typeof Button> {
  icon: ReactNode;
  label: string;
}

export function ToolButton({ icon, label, ...props }: ToolButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-xs font-normal text-muted-foreground hover:text-primary max-sm:size-9 max-sm:px-0!"
      {...props}
    >
      {icon}
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  );
}
