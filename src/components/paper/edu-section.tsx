import { cn } from "cn";

import { PaperSection } from "@/components/paper/paper-section";
import { DATE, INK, MUTED } from "@/components/paper/paper-tokens";
import { formatRange } from "@/lib/format";
import type { EduItem, ModuleTarget } from "@/lib/types";

interface EduField {
  value: (item: EduItem) => string;
  color: string;
}

export interface EduSectionProps {
  items: EduItem[];
  title: string;
  editing: boolean;
  onOpen: (target: ModuleTarget) => void;
  hidden?: boolean;
}

export function EduSection({
  items,
  title,
  editing,
  onOpen,
  hidden,
}: EduSectionProps) {
  const visible = items.filter((item) => !item.hidden);
  if (visible.length === 0) return null;

  const fields: EduField[] = [
    { value: (item) => item.degree, color: INK },
    { value: (item) => item.school, color: INK },
    { value: (item) => item.major, color: INK },
  ];
  if (visible.some((item) => item.gpa.trim())) {
    fields.push({
      value: (item) => (item.gpa.trim() ? `GPA ${item.gpa}` : ""),
      color: MUTED,
    });
  }
  if (visible.some((item) => item.rank.trim())) {
    fields.push({ value: (item) => item.rank, color: MUTED });
  }

  return (
    <PaperSection
      title={title}
      target={{ kind: "edu" }}
      editing={editing}
      onOpen={onOpen}
      hidden={hidden}
    >
      {visible.map((item) => (
        <div
          key={item.id}
          className="education-entry flex break-inside-avoid flex-wrap items-baseline justify-between gap-x-3 py-0.5 leading-5"
        >
          <div className="flex min-w-0 flex-wrap gap-x-2 gap-y-0.5">
            {fields.map((field, i) => {
              const text = field.value(item);
              return text.trim() ? (
                <span
                  className={cn(
                    "min-w-0 not-first:border-l not-first:border-(--paper-separator) not-first:pl-2",
                    i === 2 && "education-major",
                    field.color,
                  )}
                  key={i}
                >
                  {text}
                </span>
              ) : null;
            })}
          </div>
          <span className={cn("shrink-0 whitespace-nowrap tabular-nums", DATE)}>
            {formatRange(item)}
          </span>
        </div>
      ))}
    </PaperSection>
  );
}
