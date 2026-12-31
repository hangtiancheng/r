import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";

export interface ToolButtonProps extends ComponentProps<typeof Button> {
  icon: ReactNode;
  label: string;
  showMobileLabel?: boolean;
}

export function ToolButton({
  icon,
  label,
  showMobileLabel,
  ...props
}: ToolButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-xs font-normal text-muted-foreground hover:text-primary max-sm:size-10 max-sm:px-0!"
      {...props}
    >
      {icon}
      <span className={showMobileLabel ? undefined : "max-sm:sr-only"}>
        {label}
      </span>
    </Button>
  );
}
