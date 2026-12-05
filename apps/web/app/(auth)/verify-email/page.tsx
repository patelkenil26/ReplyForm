import { AuthShell } from "~/components/auth/auth-shell";
import { VerifyEmailForm } from "~/components/verify-email-form";

export const metadata = {
  title: "Verify Email • ReplyForm",
  description: "Confirm your email address for your ReplyForm account.",
  openGraph: {
    title: "Verify Email • ReplyForm",
    description: "Confirm your email address for your ReplyForm account.",
  },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params?.token || "";

  return (
    <AuthShell switchPrompt={{ text: "Already verified?", label: "Sign in", href: "/login" }}>
      <VerifyEmailForm token={token || undefined} />
    </AuthShell>
  );
}
