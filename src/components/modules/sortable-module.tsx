import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "cn";

export function SortableModule({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      data-module-key={id}
      className={cn(
        "relative rounded-lg pl-7",
        isDragging && "z-10 bg-accent shadow-md ring-1 ring-primary/25",
      )}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Move ${label}`}
        title="Drag to reorder or press Space and use the arrow keys"
        className="absolute top-1 left-0 flex size-7 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/50 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <span className="grid grid-cols-2 gap-0.5" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="size-0.75 rounded-full bg-current" />
          ))}
        </span>
      </button>
      {children}
    </div>
  );
}
