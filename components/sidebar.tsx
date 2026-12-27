"use client";

import { authClient } from "@/lib/auth/auth-client";
import { getNavigation, isActiveItem } from "@/lib/navigation";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import { usePathname } from "next/navigation";
import { NotificationBadge } from "./notifications/notification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { AccountMenu } from "./account-menu";

export function Sidebar() {
  const pathname = usePathname();
  const session = authClient.useSession();
  const username = session.data?.user.username ?? "";
  const navigation = getNavigation(username);

  return (
    <div className="hidden md:flex flex-col h-full w-64 shrink-0 border-r border-border bg-background">
      <div className="p-4">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-lg">𝕏</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item, key) => {
          const isActive = isActiveItem(item, pathname);
          const Icon = item.icon;
          return (
            <Link key={key} href={item.href} className="cursor-pointer">
              <Button
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start h-12 px-4`}
              >
                {item.name === "Notifications" ? (
                  <NotificationBadge />
                ) : (
                  <Icon className="mr-4 h-5 w-5" />
                )}

                <span className="text-lg ml-4">{item.name}</span>
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 p-3 rounded-full hover:bg-muted">
          <Link
            href={username ? `/profile/${username}` : "#"}
            className="flex items-center space-x-3 flex-1 min-w-0"
          >
            <Avatar className="h-10 w-10">
              <AvatarImage src={session.data?.user.avatar ?? ""} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {session.data?.user.name}
              </p>
              <p className="text-sm text-muted-foreground truncate">
                @{username}
              </p>
            </div>
          </Link>

          <AccountMenu
            triggerClassName="p-1 rounded-full hover:bg-muted/50 transition-colors pointer-coarse:size-11"
            menuClassName="left-0"
          >
            <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
          </AccountMenu>
        </div>
      </div>
    </div>
  );
}
