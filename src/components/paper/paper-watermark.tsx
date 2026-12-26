import { useLayoutEffect, useRef } from "react";

import { toast } from "@/components/ui/toast";
import { createPaperWatermark } from "@/lib/watermark";

export function PaperWatermark({ showSignature }: { showSignature: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const mode = showSignature ? "signature" : "blind";

  useLayoutEffect(() => {
    const parent = layer.current!;
    const watermark = createPaperWatermark(parent);
    watermark.create().catch(() => {
      if (parent.isConnected)
        toast.add({ title: "Could not load the watermark", type: "error" });
    });
    return () => watermark.destroy();
  }, [mode]);

  return (
    <div
      key={mode}
      ref={layer}
      aria-hidden="true"
      data-watermark={mode}
      className="pointer-events-none absolute inset-0 -z-10 dark:mix-blend-screen dark:invert"
    />
  );
}
