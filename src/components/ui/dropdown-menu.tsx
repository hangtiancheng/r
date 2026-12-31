import { MenuItem, MenuItems } from "@headlessui/react";
import { cn } from "cn";
export {
  Menu as DropdownMenu,
  MenuButton as DropdownMenuTrigger,
  MenuSection as DropdownMenuGroup,
  MenuSeparator as DropdownMenuSeparator,
} from "@headlessui/react";
export function DropdownMenuContent({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MenuItems
      anchor="bottom end"
      transition
      className="z-50 min-w-40 origin-top-right rounded-xl border bg-popover p-1.5 shadow-xl transition duration-150 [--anchor-gap:8px] focus:outline-none data-closed:scale-95 data-closed:opacity-0 [&_[role=separator]]:my-1 [&_[role=separator]]:border-t"
    >
      {children}
    </MenuItems>
  );
}
export function DropdownMenuItem({
  variant,
  children,
  onClick,
}: {
  variant?: "destructive";
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <MenuItem
      as="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm data-focus:bg-accent [&_svg]:size-4",
        variant === "destructive" && "text-destructive",
      )}
    >
      {children}
    </MenuItem>
  );
}
