import { AuthUIProvider } from "@/components/auth/auth-ui-provider";
import { ResetOnHide } from "@/components/auth/reset-on-hide";
import { TwoFactorSettings } from "@/components/auth/two-factor/two-factor-settings";
import MainLayout from "@/components/main-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/auth/auth-actions";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Security",
  robots: { index: false, follow: false },
};

export default function SecurityPage() {
  return (
    <MainLayout>
      <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border p-4 z-10">
        <h1 className="text-xl font-bold">Security</h1>
      </div>
      <div className="p-4">
        <Suspense fallback={<Skeleton className="h-48 w-full" />}>
          <TwoFactorSection />
        </Suspense>
      </div>
    </MainLayout>
  );
}

async function TwoFactorSection() {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const passwordAccount = await prisma.account.findFirst({
    where: { userId: session.user.id, providerId: "credential" },
    select: { id: true },
  });

  if (!passwordAccount) {
    return (
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Two-Factor Authentication</h2>
        <p className="text-sm text-muted-foreground">
          You sign in with Google, so there is no password here to protect. To
          add a second step, turn on 2-Step Verification in your Google
          account.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <ResetOnHide>
        <AuthUIProvider>
          <TwoFactorSettings />
        </AuthUIProvider>
      </ResetOnHide>
      <p className="text-sm text-muted-foreground">
        The second step applies when you sign in with your password. Signing in
        with Google skips it.
      </p>
    </div>
  );
}
