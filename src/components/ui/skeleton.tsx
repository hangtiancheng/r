import type * as Preact from "preact";
import { cn } from "cn";

function Skeleton({ className, ...props }: Preact.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-muted animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
