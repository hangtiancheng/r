import { useSignal, type ReadonlySignal } from "@preact/signals";
import { useRef } from "preact/hooks";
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
  exporting: ReadonlySignal<boolean>;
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
  const resetOpen = useSignal(false);
  const watermarkOpen = useSignal(false);
  const isExporting = exporting.value;
  return (
    <div className="sticky top-0 z-20 flex h-10 items-center gap-1 rounded-t-xl border-b border-border/60 bg-background/85 px-2 backdrop-blur-sm">
      <div className="min-w-0 flex-1 truncate px-1.5 text-[13px] font-medium text-foreground/85">
        {title}
      </div>
      <label className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-xs text-muted-foreground select-none">
        <span>水印</span>
        <Switch
          aria-label="水印"
          size="sm"
          checked={showSignature}
          disabled={isExporting}
          onCheckedChange={onWatermarkChange}
        />
      </label>
      <Button size="sm" className="rounded-full shadow-xs" onClick={onEdit}>
        <SquarePenIcon data-icon="inline-start" />
        编辑
      </Button>
      <Separator orientation="vertical" className="h-3.5" />
      <ToolButton
        icon={
          isExporting ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <FileDownIcon data-icon="inline-start" />
          )
        }
        label="导出"
        title="导出为 PDF 文件"
        disabled={isExporting}
        onClick={onExportPdf}
      />
      <Separator orientation="vertical" className="h-3.5" />
      <ThemeMenu />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <ToolButton
              icon={<EllipsisIcon data-icon="inline-start" />}
              label="更多"
            />
          }
        />
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onCopyJson}>
              <CopyIcon data-icon="inline-start" />
              复制简历 JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownloadJson}>
              <DownloadIcon data-icon="inline-start" />
              下载简历 JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => importInputRef.current?.click()}>
              <UploadIcon data-icon="inline-start" />
              导入简历 JSON
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => (watermarkOpen.value = true)}>
            <ScanEyeIcon data-icon="inline-start" />
            查看截图暗水印
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => (resetOpen.value = true)}
          >
            <RotateCcwIcon data-icon="inline-start" />
            重置默认简历
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <WatermarkDialog
        open={watermarkOpen.value}
        onOpenChange={(open) => (watermarkOpen.value = open)}
      />
      <ResetResumeDialog
        open={resetOpen.value}
        onOpenChange={(open) => (resetOpen.value = open)}
        onReset={() => {
          resetOpen.value = false;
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
