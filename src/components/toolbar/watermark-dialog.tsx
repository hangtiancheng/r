import { useRef } from "preact/hooks";

import {
  Dialog,
  DialogContent,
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
      toast.add({ title: "截图读取失败", type: "error" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>查看截图暗水印</DialogTitle>
        </DialogHeader>
        <Input
          type="file"
          aria-label="选择截图"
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
            aria-label="暗水印显影"
            className="mx-auto max-w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
