import { cn } from "cn";
export function ScrollArea({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("overflow-auto overscroll-contain", className)}
      {...props}
    />
  );
}
