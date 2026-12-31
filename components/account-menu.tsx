"use client";

import { signOut } from "@/lib/auth/auth-actions";
import { cn } from "@/lib/utils";
import { LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ReactNode, useEffect, useRef, useState } from "react";
import { ThemePicker } from "./theme-picker";
import { Button } from "./ui/button";

interface AccountMenuProps {
  /** What the trigger button shows. */
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
}

/** Button that opens the account actions above it. */
export function AccountMenu({
  children,
  className,
  triggerClassName,
  menuClassName,
}: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={cn("relative", className)} ref={menuRef}>
      <Button
        variant={"ghost"}
        aria-label="Account menu"
        aria-expanded={isOpen}
        className={triggerClassName}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {children}
      </Button>

      {isOpen && (
        <div
          className={cn(
            "absolute bottom-full mb-2 w-56 bg-popover border border-border rounded-lg shadow-lg z-50",
            menuClassName,
          )}
        >
          <ThemePicker />
          <div className="border-t border-border" />
          <Button
            asChild
            variant={"ghost"}
            className="w-full px-4 py-2 text-left text-sm hover:bg-muted/50 flex items-center space-x-2 pointer-coarse:h-12"
          >
            <Link href="/settings/security" onClick={() => setIsOpen(false)}>
              <ShieldCheck />
              <span>Security</span>
            </Link>
          </Button>
          <Button
            onClick={signOut}
            variant={"ghost"}
            className="w-full px-4 py-2 text-left text-sm text-destructive hover:text-destructive hover:bg-muted/50 flex items-center space-x-2 pointer-coarse:h-12"
          >
            <LogOut />
            <span>Log Out</span>
          </Button>
        </div>
      )}
    </div>
  );
}
