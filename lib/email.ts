import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM;

/** Emailed codes are only offered when a sender is configured. */
export const canSendEmail = Boolean(apiKey && from);

export async function sendTwoFactorCode(to: string, code: string) {
  if (!apiKey || !from) {
    throw new Error("Set RESEND_API_KEY and EMAIL_FROM to send email.");
  }

  // Resend returns errors instead of throwing them.
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    subject: "Your sign-in code",
    text: [
      `Your Twitter Clone sign-in code is ${code}.`,
      "It expires in 3 minutes.",
      "If you didn't try to sign in, someone else may know your password.",
    ].join("\n\n"),
  });

  if (error) {
    throw new Error(`Could not send the sign-in code: ${error.message}`);
  }
}
