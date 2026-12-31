import { useRef, useState } from "react";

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
  const [reading, setReading] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);

  async function showScreenshot(file: File) {
    const canvas = preview.current;
    if (!canvas || reading) return;
    setReading(true);
    canvas.hidden = true;
    try {
      await revealWatermark(file, canvas);
      canvas.hidden = false;
    } catch {
      toast.add({ title: "Could not read the screenshot", type: "error" });
    } finally {
      setReading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[95dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Reveal hidden watermark</DialogTitle>
        </DialogHeader>
        <Input
          disabled={reading}
          type="file"
          aria-label="Choose a screenshot"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void showScreenshot(file);
          }}
        />
        <div className="max-h-[55dvh] overflow-auto rounded-md has-[[hidden]]:hidden">
          <canvas
            ref={preview}
            hidden
            aria-label="Revealed watermark"
            className="mx-auto max-w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
