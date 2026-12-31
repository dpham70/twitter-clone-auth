import { AuthUIProvider } from "@/components/auth/auth-ui-provider";
import { ResetOnHide } from "@/components/auth/reset-on-hide";
import { TwoFactorChallenge } from "@/components/auth/two-factor/two-factor-challenge";
import { canSendEmail } from "@/lib/email";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Two-factor authentication",
  robots: { index: false, follow: false },
};

export default function TwoFactorPage() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-background p-4">
      <ResetOnHide>
        <AuthUIProvider>
          <TwoFactorChallenge
            className="max-w-md"
            canEmailCodes={canSendEmail}
          />
        </AuthUIProvider>
      </ResetOnHide>
    </main>
  );
}
