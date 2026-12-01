import MarkdownPreview from "@uiw/react-markdown-preview";
import { cn } from "cn";

export interface PaperMarkdownProps {
  source: string;
}

// wmde-markdown ships its own unlayered stylesheet, so overrides need the
// important modifier to win the cascade against it.
const WMDE = [
  "[&_.wmde-markdown]:bg-transparent!",
  "[&_.wmde-markdown]:font-sans!",
  "[&_.wmde-markdown]:text-sm!",
  "[&_.wmde-markdown]:leading-5.5!",
  "[&_.wmde-markdown_p]:my-0.5!",
  "[&_.wmde-markdown_ol]:my-0.5!",
  "[&_.wmde-markdown_ol]:pl-[1.4em]!",
  "[&_.wmde-markdown_ul]:my-0.5!",
  "[&_.wmde-markdown_ul]:list-disc!",
  "[&_.wmde-markdown_ul]:pl-[1.4em]!",
  "[&_.wmde-markdown_li+li]:mt-0.5!",
  "[&_.wmde-markdown]:text-(--paper-muted)!",
  "[&_.wmde-markdown]:[--color-fg-default:var(--paper-muted)]!",
  "[&_.wmde-markdown_a]:text-primary!",
  "[&_.wmde-markdown_a]:no-underline!",
  "[&_.wmde-markdown_a:hover]:underline!",
  "[&_.wmde-markdown_code]:text-[12.5px]!",
].join(" ");

export function PaperMarkdown({ source }: PaperMarkdownProps) {
  const body = typeof source === "string" ? source : "";
  if (!body.trim()) return null;
  return (
    <div className={cn("mt-0.5", WMDE)}>
      <MarkdownPreview
        source={body}
        components={{
          a: ({ children, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      />
    </div>
  );
}
