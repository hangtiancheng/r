import { ChevronDownIcon } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Switch } from "@/components/ui/switch";
import { isModuleHidden, type ModuleMeta } from "@/lib/modules";
import type { ModuleKind, ModuleTarget, ResumeDoc } from "@/lib/types";

export interface ModuleRowProps {
  meta: ModuleMeta;
  data: ResumeDoc;
  onOpen: (target: ModuleTarget) => void;
  onToggleModule: (kind: ModuleKind) => void;
  onToggleItem: (kind: ModuleKind, id: string) => void;
}

export function ModuleRow({
  meta,
  data,
  onOpen,
  onToggleModule,
  onToggleItem,
}: ModuleRowProps) {
  const entries = meta.entries?.(data) ?? [];
  const hidden = isModuleHidden(data, meta.kind);
  const expandable = entries.length > 0;

  return (
    <Disclosure>
      {({ open }) => (
        <>
          <Item
            size="xs"
            className={cn(
              "px-1.5 py-1 transition-colors hover:bg-accent/60",
              hidden && "opacity-50",
            )}
          >
            <ItemContent className="min-w-0 flex-1">
              <ItemTitle className="w-full min-w-0 gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  className="-mx-1.5 min-w-0 flex-1 justify-start text-[13px] font-normal"
                  onClick={() => onOpen({ kind: meta.kind })}
                >
                  <span className="truncate">{meta.label}</span>
                </Button>
                {expandable && (
                  <Badge variant="secondary">{entries.length}</Badge>
                )}
                {expandable && (
                  <DisclosureButton
                    as={Button}
                    variant="ghost"
                    size="icon-xs"
                    aria-label={
                      open ? `Collapse ${meta.label}` : `Expand ${meta.label}`
                    }
                  >
                    <ChevronDownIcon
                      className={cn(
                        "transition-transform",
                        !open && "-rotate-90",
                      )}
                    />
                  </DisclosureButton>
                )}
              </ItemTitle>
            </ItemContent>
            <ItemActions>
              <Switch
                size="sm"
                checked={!hidden}
                onCheckedChange={() => onToggleModule(meta.kind)}
                aria-label={`${hidden ? "Show" : "Hide"} ${meta.label}`}
              />
            </ItemActions>
          </Item>
          <DisclosurePanel>
            <ItemGroup className="gap-0.5 py-0.5">
              {entries.map((entry) => (
                <Item
                  key={entry.id}
                  size="xs"
                  className={cn(
                    "px-1.5 py-0.5 transition-colors hover:bg-accent/60",
                    entry.hidden && "opacity-50",
                  )}
                >
                  <ItemContent className="min-w-0 flex-1 pl-7">
                    <ItemTitle className="w-full min-w-0">
                      <Button
                        variant="ghost"
                        size="xs"
                        className="-mx-1.5 min-w-0 flex-1 justify-start text-xs font-normal"
                        onClick={() => onOpen({ kind: meta.kind })}
                      >
                        <span className="truncate">
                          {entry.name || "(Untitled)"}
                        </span>
                      </Button>
                    </ItemTitle>
                  </ItemContent>
                  <ItemActions>
                    <Switch
                      size="sm"
                      checked={!entry.hidden}
                      onCheckedChange={() => onToggleItem(meta.kind, entry.id)}
                      aria-label={`${entry.hidden ? "Show" : "Hide"} ${entry.name || meta.label} entry`}
                    />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}
