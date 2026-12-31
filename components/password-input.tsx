"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useLayoutEffect, useState } from "react";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type"> & {
  /** What the button shows or hides, for screen readers. */
  toggleLabel?: string;
};

export function PasswordInput({
  className,
  disabled,
  toggleLabel = "password",
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  // Next.js keeps this state when the page is hidden (cacheComponents), so
  // without this the next password typed here would start out visible.
  useLayoutEffect(() => {
    return () => setIsVisible(false);
  }, []);

  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...props}
        type={isVisible ? "text" : "password"}
        disabled={disabled}
        // Edge adds its own reveal button, which would sit beside ours.
        className={cn(
          "pr-9 pointer-coarse:pr-11 [&::-ms-reveal]:hidden",
          className,
        )}
      />
      <button
        type="button"
        aria-label={`${isVisible ? "Hide" : "Show"} ${toggleLabel}`}
        disabled={disabled}
        onClick={() => setIsVisible((prev) => !prev)}
        className="absolute inset-y-0 right-0 flex w-9 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
