import { PaperRow } from "@/components/paper/paper-row";
import { PaperSection } from "@/components/paper/paper-section";
import { formatResumeDate } from "@/lib/format";
import type { HonorItem, ModuleTarget } from "@/lib/types";

export interface HonorSectionProps {
  items: HonorItem[];
  title: string;
  editing: boolean;
  onOpen: (target: ModuleTarget) => void;
  hidden?: boolean;
}

export function HonorSection({
  items,
  title,
  editing,
  onOpen,
  hidden,
}: HonorSectionProps) {
  const visible = items.filter((item) => !item.hidden);
  if (visible.length === 0) return null;
  return (
    <PaperSection
      title={title}
      target={{ kind: "honor" }}
      editing={editing}
      onOpen={onOpen}
      hidden={hidden}
    >
      {visible.map((item) => (
        <PaperRow
          key={item.id}
          label={[item.name, item.issuer].filter(Boolean).join(" · ")}
          meta={item.date ? formatResumeDate(item.date) : undefined}
        />
      ))}
    </PaperSection>
  );
}
