import {
  Dialog as Modal,
  DialogBackdrop,
  DialogPanel,
  CloseButton,
} from "@headlessui/react";
import { XIcon } from "lucide-react";
import { cn } from "cn";
export {
  DialogTitle,
  Description as DialogDescription,
} from "@headlessui/react";

type Part = React.ComponentProps<"div">;
export function Dialog({
  open,
  onOpenChange,
  children,
  role,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  role?: "alertdialog" | "dialog";
}) {
  return (
    <Modal
      open={open}
      onClose={onOpenChange}
      role={role}
      className="relative z-50"
    >
      <DialogBackdrop className="fixed inset-0 bg-slate-950/40 backdrop-blur-[3px]" />
      <div className="fixed inset-0 flex items-center justify-center p-2">
        {children}
      </div>
    </Modal>
  );
}
export function DialogContent({
  showCloseButton = true,
  className,
  children,
}: {
  showCloseButton?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogPanel
      data-slot="dialog-content"
      className={cn(
        "relative grid w-full max-w-md gap-5 rounded-2xl bg-card p-6 shadow-2xl ring-1 ring-border",
        className,
      )}
    >
      {children}
      {showCloseButton && (
        <CloseButton
          aria-label="Close"
          className="absolute top-4 right-4 rounded-md p-1 hover:bg-muted"
        >
          <XIcon className="size-4" />
        </CloseButton>
      )}
    </DialogPanel>
  );
}
export function DialogHeader({ className, ...props }: Part) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 [&_h2]:text-lg [&_h2]:font-bold [&_p]:text-sm [&_p]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
export function DialogFooter({ className, ...props }: Part) {
  return (
    <div
      className={cn("flex justify-end gap-2 border-t pt-4", className)}
      {...props}
    />
  );
}
