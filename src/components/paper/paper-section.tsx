import type { ReactNode } from "react";
import { cn } from "cn";

import { HEAD_BLUE } from "@/components/paper/paper-tokens";
import type { ModuleTarget } from "@/lib/types";

export interface PaperSectionProps {
  title?: string;
  target: ModuleTarget;
  editing: boolean;
  onOpen: (target: ModuleTarget) => void;
  hidden?: boolean;
  children: ReactNode;
}

export function PaperSection({
  title,
  target,
  editing,
  onOpen,
  hidden,
  children,
}: PaperSectionProps) {
  if (hidden) return null;
  return (
    <section
      onClick={
        editing
          ? (event) => {
              event.preventDefault();
              onOpen(target);
            }
          : undefined
      }
      className={cn(
        "mt-6 first:mt-0 print:mt-3",
        editing &&
          "-mx-1.5 cursor-pointer rounded-md px-1.5 py-1 transition-colors hover:bg-accent/50 hover:ring-1 hover:ring-primary/30",
      )}
    >
      {title && (
        <div className="paper-section-heading mb-2.5 flex items-center gap-3">
          <h2
            className={cn(
              "text-base leading-6 font-bold tracking-wide",
              HEAD_BLUE,
            )}
          >
            {title}
          </h2>
          <div
            className="h-px flex-1 bg-[linear-gradient(90deg,rgb(var(--paper-rule))_0%,rgba(var(--paper-rule),0.45)_60%,rgba(var(--paper-rule),0)_100%)]"
            aria-hidden
          />
        </div>
      )}
      {children}
    </section>
  );
}
