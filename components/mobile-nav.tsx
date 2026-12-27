"use client";

import { authClient } from "@/lib/auth/auth-client";
import { getNavigation, isActiveItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "./account-menu";
import { NotificationBadge } from "./notifications/notification-badge";

const itemClassName =
  "flex h-14 w-full flex-col items-center justify-center gap-1 rounded-none px-0 text-xs font-medium text-muted-foreground";

interface MobileNavProps {
  /** Set on pages without the sidebar, which otherwise loads the count. */
  loadUnreadCount?: boolean;
}

/** Bottom tab bar that replaces the sidebar below the `md` breakpoint. */
export function MobileNav({ loadUnreadCount = false }: MobileNavProps) {
  const pathname = usePathname();
  const session = authClient.useSession();
  const navigation = getNavigation(session.data?.user.username ?? "");

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:hidden"
    >
      <div className="grid grid-cols-4">
        {navigation.map((item) => {
          const isActive = isActiveItem(item, pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                itemClassName,
                "outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-muted",
                isActive && "font-semibold text-foreground",
              )}
            >
              {item.name === "Notifications" ? (
                <NotificationBadge loadCount={loadUnreadCount} />
              ) : (
                <Icon className="h-5 w-5" />
              )}
              <span>{item.name}</span>
            </Link>
          );
        })}
        <AccountMenu triggerClassName={itemClassName} menuClassName="right-2">
          <MoreHorizontal className="size-5" />
          <span>More</span>
        </AccountMenu>
      </div>
    </nav>
  );
}
