import { AuthShell } from "~/components/auth/auth-shell";
import { ResetPasswordForm } from "~/components/reset-password-form";

export const metadata = {
  title: "Reset Password • Replyform",
  description: "Set a new secure password for your Replyform account.",
  openGraph: {
    title: "Reset Password • Replyform",
    description: "Set a new secure password for your Replyform account.",
  },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params?.token || "";

  return (
    <AuthShell switchPrompt={{ text: "Remembered it?", label: "Sign in", href: "/login" }}>
      <ResetPasswordForm initialToken={token} />
    </AuthShell>
  );
}
