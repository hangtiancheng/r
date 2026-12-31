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
    <div className="toolbar flex h-15 items-center gap-1 rounded-2xl border bg-card px-3 shadow-sm max-sm:h-auto max-sm:flex-wrap max-sm:px-2 max-sm:py-2 max-sm:**:data-[slot=button]:min-h-10 sm:gap-2 sm:px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="max-sm:size-10"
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
      <div className="ml-auto flex items-center gap-1 max-sm:w-full max-sm:justify-between max-sm:gap-0">
        {actions}
        <Button
          variant="ghost"
          size="icon-sm"
          className="max-sm:size-10"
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
          className="h-9 gap-2 rounded-lg px-4 shadow-sm max-sm:px-3"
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
