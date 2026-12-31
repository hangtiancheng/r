import { useRef, useState } from "react";
import {
  FileTextIcon,
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  FileDownIcon,
  RotateCcwIcon,
  ScanEyeIcon,
  SquarePenIcon,
  UploadIcon,
} from "lucide-react";

import { ResetResumeDialog } from "@/components/toolbar/reset-resume-dialog";
import { ThemeMenu } from "@/components/toolbar/theme-menu";
import { ToolButton } from "@/components/toolbar/tool-button";
import { WatermarkDialog } from "@/components/toolbar/watermark-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";

export interface ViewToolbarProps {
  title: string;
  showSignature: boolean;
  onWatermarkChange: (visible: boolean) => void;
  exporting: boolean;
  onEdit: () => void;
  onExportPdf: () => void;
  onDownloadJson: () => void;
  onCopyJson: () => void;
  onImportJson: (file: File) => void;
  onReset: () => void;
}

export function ViewToolbar({
  title,
  showSignature,
  onWatermarkChange,
  exporting,
  onEdit,
  onExportPdf,
  onDownloadJson,
  onCopyJson,
  onImportJson,
  onReset,
}: ViewToolbarProps) {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [watermarkOpen, setWatermarkOpen] = useState(false);
  return (
    <div className="toolbar flex h-15 items-center gap-1 rounded-2xl border bg-card px-3 shadow-sm max-sm:grid max-sm:h-auto max-sm:grid-cols-[minmax(0,1fr)_auto_2.5rem_2.5rem] max-sm:gap-y-2 max-sm:py-2.5 sm:gap-2 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3 text-sm font-semibold max-sm:col-span-2 max-sm:gap-2 max-sm:pr-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-primary max-[360px]:hidden">
          <FileTextIcon className="size-5" />
        </span>
        <span className="truncate">{title}</span>
      </div>
      <label className="flex h-7 shrink-0 cursor-pointer items-center gap-2 px-2 text-[13px] text-muted-foreground select-none max-sm:h-10 max-sm:gap-1.5 max-sm:px-0 max-sm:text-xs">
        <span>Watermark</span>
        <Switch
          aria-label="Watermark"
          size="sm"
          checked={showSignature}
          disabled={exporting}
          onCheckedChange={onWatermarkChange}
        />
      </label>
      <Button
        size="sm"
        className="h-9 gap-2 rounded-lg px-4 shadow-sm max-sm:col-span-2 max-sm:col-start-3 max-sm:row-start-1 max-sm:h-10 max-sm:justify-self-end"
        onClick={onEdit}
      >
        <SquarePenIcon data-icon="inline-start" />
        Edit
      </Button>
      <Separator orientation="vertical" className="h-3.5 max-sm:hidden" />
      <ToolButton
        icon={
          exporting ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <FileDownIcon data-icon="inline-start" />
          )
        }
        label="Export"
        showMobileLabel
        variant="outline"
        className="h-9 gap-2 px-3 max-sm:h-10 max-sm:gap-1 max-sm:px-2! max-sm:text-xs"
        title="Export as PDF"
        disabled={exporting}
        onClick={onExportPdf}
      />
      <Separator orientation="vertical" className="h-3.5 max-sm:hidden" />
      <ThemeMenu />
      <DropdownMenu>
        <DropdownMenuTrigger
          as={ToolButton}
          icon={<EllipsisIcon data-icon="inline-start" />}
          label="More"
        />
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onCopyJson}>
              <CopyIcon data-icon="inline-start" />
              Copy resume JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownloadJson}>
              <DownloadIcon data-icon="inline-start" />
              Download resume JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => importInputRef.current?.click()}>
              <UploadIcon data-icon="inline-start" />
              Import resume JSON
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setWatermarkOpen(true)}>
            <ScanEyeIcon data-icon="inline-start" />
            Reveal hidden watermark
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Reset to default
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <WatermarkDialog open={watermarkOpen} onOpenChange={setWatermarkOpen} />
      <ResetResumeDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        onReset={() => {
          setResetOpen(false);
          onReset();
        }}
      />
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file) onImportJson(file);
        }}
      />
    </div>
  );
}
