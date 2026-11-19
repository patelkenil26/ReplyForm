import { AuthShell } from "~/components/auth/auth-shell";
import { ForgotPasswordForm } from "~/components/forgot-password-form";

export const metadata = {
  title: "Forgot Password • ChaiForm",
  description: "Recover your ChaiForm account password with an email reset link.",
  openGraph: {
    title: "Forgot Password • ChaiForm",
    description: "Recover your ChaiForm account password with an email reset link.",
  },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell switchPrompt={{ text: "Remembered it?", label: "Sign in", href: "/login" }}>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
