"use client";

import { themes, type Theme } from "@/lib/theme";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { useTheme } from "./theme";

const options: Record<Theme, { label: string; icon: LucideIcon }> = {
  system: { label: "System", icon: Monitor },
  light: { label: "Light", icon: Sun },
  dark: { label: "Dark", icon: Moon },
};

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const groupName = useId();

  return (
    <fieldset className="p-2">
      <legend className="float-left w-full px-1 pb-2 text-xs font-medium text-muted-foreground">
        Theme
      </legend>
      <div className="clear-both grid grid-cols-3 gap-1">
        {themes.map((value) => {
          const { label, icon: Icon } = options[value];
          return (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name={groupName}
                value={value}
                checked={theme === value}
                onChange={() => setTheme(value)}
                className="peer sr-only"
              />
              <span className="flex h-14 flex-col items-center justify-center gap-1 rounded-md text-xs text-muted-foreground hover:text-foreground peer-checked:bg-muted peer-checked:font-medium peer-checked:text-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
                <Icon aria-hidden className="size-4" />
                {label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
