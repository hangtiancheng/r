import { useId, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RequiredIndicator } from "@/components/controls/required-indicator";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";

export interface BuiltinDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  defaultName: string;
  onConfirm: (name: string) => void;
}

interface ModuleDialogProps extends Omit<BuiltinDialogProps, "defaultName"> {
  defaultName?: string;
  title?: string;
  titleAction?: ReactNode;
  children: ReactNode;
}

export function ModuleDialog({
  open,
  onOpenChange,
  name,
  defaultName,
  title,
  titleAction,
  onConfirm,
  children,
}: ModuleDialogProps) {
  const nameId = useId();
  const [value, setValue] = useState(name);
  const [invalid, setInvalid] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  function apply() {
    if (!value.trim()) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    onConfirm(value.trim());
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-1rem)] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 sm:max-w-200"
      >
        <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-border/60 px-3 py-3 sm:px-5">
          <DialogTitle className="min-w-0 truncate text-lg font-bold">
            {title ?? (value.trim() || defaultName || "Custom section")}
          </DialogTitle>
          {titleAction}
        </DialogHeader>
        <div className="max-h-[min(72dvh,640px)] min-h-0 overflow-y-auto overscroll-contain">
          <FieldGroup className="gap-3 px-3 py-4 sm:px-5">
            <Field data-invalid={invalid}>
              <FieldLabel htmlFor={nameId}>
                Section name <RequiredIndicator />
              </FieldLabel>
              <div className="flex items-center gap-2">
                <Input
                  id={nameId}
                  required
                  ref={input}
                  value={value}
                  placeholder="Enter a section name"
                  aria-describedby={invalid ? nameId + "-error" : undefined}
                  aria-invalid={invalid}
                  onChange={(event) => {
                    setValue(event.target.value);
                    setInvalid(false);
                  }}
                />
                {defaultName && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={value === defaultName}
                    onClick={() => {
                      setValue(defaultName);
                      setInvalid(false);
                    }}
                  >
                    Use default
                  </Button>
                )}
              </div>
              {invalid && (
                <FieldError id={nameId + "-error"}>
                  Enter a section name.
                </FieldError>
              )}
            </Field>
            {children}
          </FieldGroup>
        </div>
        <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-2 border-border/60 bg-transparent px-3 py-3 max-sm:*:h-10 sm:px-5">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" className="rounded-lg px-4" onClick={apply}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
