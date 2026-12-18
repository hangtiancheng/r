import { useRef } from "preact/hooks";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { revealWatermark } from "@/lib/watermark";

interface WatermarkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WatermarkDialog({ open, onOpenChange }: WatermarkDialogProps) {
  const preview = useRef<HTMLCanvasElement>(null);

  async function showScreenshot(file: File) {
    const canvas = preview.current!;
    canvas.hidden = true;
    try {
      await revealWatermark(file, canvas);
      canvas.hidden = false;
    } catch {
      toast.add({ title: "无法读取截图，请选择有效的图片", type: "error" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>查看截图暗水印</DialogTitle>
          <DialogDescription>
            选择简历区域的原始 PNG
            截图。图片仅在本机处理，压缩或缩放可能导致暗水印丢失。
          </DialogDescription>
        </DialogHeader>
        <Input
          type="file"
          aria-label="选择简历截图"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void showScreenshot(file);
          }}
        />
        <div className="max-h-[55dvh] overflow-auto rounded-md has-[[hidden]]:hidden">
          <canvas
            ref={preview}
            hidden
            aria-label="暗水印显影结果"
            className="mx-auto max-w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
