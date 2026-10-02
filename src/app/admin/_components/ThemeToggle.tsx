"use client";

import { useAdminTheme, type AdminThemeChoice } from "@/lib/admin/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/admin-ui/dropdown-menu";

const OPTIONS = [
  { value: "light", label: "Luminos", Icon: SunIcon },
  { value: "dark", label: "Întunecat", Icon: MoonIcon },
  { value: "system", label: "Ca sistemul", Icon: MonitorIcon },
] as const;

export function ThemeToggle() {
  const { theme, setTheme, mounted } = useAdminTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Schimbă tema" />
        }
      >
        <SunIcon className={mounted ? "dark:hidden" : undefined} />
        <MoonIcon className={mounted ? "hidden dark:block" : "hidden"} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => setTheme(value as AdminThemeChoice)}
        >
          {OPTIONS.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
