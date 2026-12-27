import { Suspense } from "react";
import { MobileNav } from "./mobile-nav";
import { Sidebar } from "./sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-dvh bg-background pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <Suspense
        fallback={
          <div className="hidden md:block h-full w-64 shrink-0 border-r border-border bg-background" />
        }
      >
        <Sidebar />
      </Suspense>
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-2xl mx-auto pb-mobile-nav">{children}</div>
      </main>
      <div className="hidden lg:block w-80 shrink-0 border-l border-border bg-background p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">What&apos;s happening</h3>
          <div className="space-y-3">
            <div className="p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground">
                Technology · Trending
              </p>
              <p className="font-semibold">#NextJS</p>
              <p className="text-sm text-muted-foreground">12.5K posts</p>
            </div>
            <div className="p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground">
                Technology · Trending
              </p>
              <p className="font-semibold">#React</p>
              <p className="text-sm text-muted-foreground">8.2K posts</p>
            </div>
          </div>
        </div>
      </div>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
    </div>
  );
}
