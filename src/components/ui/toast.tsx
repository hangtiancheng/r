import { observable, action } from "mobx";
import { observer } from "mobx-react-lite";
import { CircleCheck, CircleAlert, X } from "lucide-react";
type Notice = { title: string; description?: string; type?: "error" };
const notices = observable.map<number, Notice>();
let nextId = 0;
const dismiss = action((id: number) => {
  notices.delete(id);
});
export const toast = {
  add: action((notice: Notice) => {
    const id = ++nextId;
    notices.set(id, notice);
    setTimeout(() => dismiss(id), notice.type ? 8000 : 3500);
  }),
};
export const Toaster = observer(function Toaster({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] grid w-80 max-w-[calc(100vw-2rem)] gap-2 print:hidden">
        {Array.from(notices, ([id, n]) => (
          <div
            key={id}
            role={n.type ? "alert" : "status"}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border bg-popover p-4 text-sm shadow-lg"
          >
            {n.type ? (
              <CircleAlert className="size-5 shrink-0 text-destructive" />
            ) : (
              <CircleCheck className="size-5 shrink-0 text-primary" />
            )}
            <div className="flex-1 wrap-anywhere">
              <strong>{n.title}</strong>
              <p className="text-muted-foreground">{n.description}</p>
            </div>
            <button aria-label="Dismiss" onClick={() => dismiss(id)}>
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
});
