import type { ReactNode } from "react";
import { ArrowLeftIcon, DownloadIcon } from "lucide-react";

import { ThemeMenu } from "@/components/toolbar/theme-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export interface EditTopBarProps {
  title: string;
  saving: boolean;
  onTitleChange: (title: string) => void;
  onCancel: () => void;
  onBackup: () => void;
  onSave: () => void;
  actions?: ReactNode;
}

export function EditTopBar({
  title,
  saving,
  onTitleChange,
  onCancel,
  onBackup,
  onSave,
  actions,
}: EditTopBarProps) {
  return (
    <div className="flex h-10 items-center gap-2 rounded-t-xl border-b border-border/60 bg-background/85 px-2 backdrop-blur-sm max-sm:h-auto max-sm:flex-wrap max-sm:py-1.5 max-sm:**:data-[slot=button]:min-h-9">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Exit editor"
        onClick={onCancel}
      >
        <ArrowLeftIcon />
      </Button>
      <Input
        value={title}
        placeholder="Resume title"
        aria-label="Resume title"
        onChange={(e) => onTitleChange(e.target.value)}
        className="h-7 w-full border-transparent bg-transparent text-base shadow-none transition-colors hover:border-input focus-visible:border-ring max-sm:h-9 max-sm:flex-1 sm:max-w-75 md:text-[13px]"
      />
      <div className="ml-auto flex items-center gap-1 max-sm:w-full max-sm:justify-between">
        {actions}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onBackup}
          title="Download draft JSON"
          aria-label="Download draft JSON"
        >
          <DownloadIcon />
        </Button>
        <ThemeMenu />
        <Button
          variant="ghost"
          size="sm"
          className="max-sm:px-1.5"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          className="rounded-full shadow-xs"
          onClick={onSave}
          disabled={saving}
        >
          {saving && <Spinner data-icon="inline-start" />}
          Save
        </Button>
      </div>
    </div>
  );
}
