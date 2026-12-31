import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type Theme } from "@/hooks/use-theme";

const options = {
  system: { label: "System", icon: MonitorIcon },
  light: { label: "Light", icon: SunIcon },
  dark: { label: "Dark", icon: MoonIcon },
} satisfies Record<Theme, { label: string; icon: typeof MonitorIcon }>;

export function ThemeMenu() {
  const { theme, changeTheme } = useTheme();
  const { icon: Icon, label } = options[theme];
  const title = `Appearance (${label})`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        as={Button}
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-primary max-sm:size-10"
        aria-label={title}
        title={title}
      >
        <Icon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {Object.entries(options).map(([value, { label, icon: OptionIcon }]) => (
          <DropdownMenuItem
            key={value}
            onClick={() => changeTheme(value as Theme)}
          >
            <OptionIcon />
            {label}
            {theme === value && <CheckIcon className="ml-auto text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
