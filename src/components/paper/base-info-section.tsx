import { Mail, Phone, MapPin, House } from "lucide-react";
import { Fragment } from "react";
import { cn } from "cn";

import { PaperSection } from "@/components/paper/paper-section";
import { PaperSeparator } from "@/components/paper/paper-separator";
import { INK, MUTED } from "@/components/paper/paper-tokens";
import { buildTags } from "@/lib/format";
import type { BaseInfo, ModuleTarget } from "@/lib/types";

export interface BaseInfoSectionProps {
  base: BaseInfo;
  title?: string;
  editing: boolean;
  onOpen: (target: ModuleTarget) => void;
  hidden?: boolean;
}

export function BaseInfoSection({
  base,
  title,
  editing,
  onOpen,
  hidden,
}: BaseInfoSectionProps) {
  const tags = buildTags(base);
  return (
    <PaperSection
      title={title}
      target={{ kind: "base" }}
      editing={editing}
      onOpen={onOpen}
      hidden={hidden}
    >
      <div className="min-w-0">
        <h1
          className={cn("text-[28px] leading-9 font-bold tracking-wider", INK)}
        >
          {base.name || "姓名"}
        </h1>
        {tags.length > 0 && (
          <div
            className={cn("mt-2 flex flex-wrap items-center leading-5", INK)}
          >
            {tags.map((tag, i) => (
              <Fragment key={i}>
                {i > 0 && <PaperSeparator />}
                <span>{tag}</span>
              </Fragment>
            ))}
          </div>
        )}
        <div
          className={cn(
            "mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] leading-5 max-sm:flex-col max-sm:gap-y-1.5 [&_span]:inline-flex [&_span]:max-w-full [&_span]:min-w-0 [&_span]:items-center [&_span]:gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-primary",
            MUTED,
          )}
        >
          {(base.location || base.hometown) && (
            <div className="contents">
              {base.location && (
                <span>
                  <MapPin />
                  所在地: {base.location}
                </span>
              )}
              {base.hometown && (
                <span>
                  <House />
                  籍贯: {base.hometown}
                </span>
              )}
            </div>
          )}
          <div className="contents">
            {base.email && (
              <span>
                <Mail />
                <span className="min-w-0">{base.email}</span>
              </span>
            )}
            {base.tel && (
              <span>
                <Phone />
                +86 {base.tel}
              </span>
            )}
          </div>
        </div>
      </div>
    </PaperSection>
  );
}
