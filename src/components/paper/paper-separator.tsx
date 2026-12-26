import { cn } from "cn";

export function PaperSeparator({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex w-3.5 shrink-0 items-center justify-center self-stretch",
        className,
      )}
    >
      {/* The PDF renderer positions text lower than the surrounding line box. */}
      <span className="h-3 w-px bg-(--paper-separator) in-[.resume-pdf]:relative in-[.resume-pdf]:top-2" />
    </span>
  );
}
