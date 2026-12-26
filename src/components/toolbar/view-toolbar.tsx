import { useRef, useState } from "react";
import {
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
    <div className="flex h-10 items-center gap-1 rounded-t-xl border-b border-border/60 bg-background/85 px-2 backdrop-blur-sm max-sm:h-auto max-sm:flex-wrap max-sm:justify-between max-sm:py-1.5 max-sm:**:data-[slot=button]:min-h-9">
      <div className="min-w-0 flex-1 truncate px-1.5 text-[13px] font-medium text-foreground/85 max-sm:basis-full">
        {title}
      </div>
      <label className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-xs text-muted-foreground select-none max-sm:px-1">
        <span>Watermark</span>
        <Switch
          aria-label="Watermark"
          size="sm"
          checked={showSignature}
          disabled={exporting}
          onCheckedChange={onWatermarkChange}
        />
      </label>
      <Button size="sm" className="rounded-full shadow-xs" onClick={onEdit}>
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
        title="Export as PDF"
        disabled={exporting}
        onClick={onExportPdf}
      />
      <Separator orientation="vertical" className="h-3.5 max-sm:hidden" />
      <ThemeMenu />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <ToolButton
              icon={<EllipsisIcon data-icon="inline-start" />}
              label="More"
            />
          }
        />
        <DropdownMenuContent align="end" className="min-w-40">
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
