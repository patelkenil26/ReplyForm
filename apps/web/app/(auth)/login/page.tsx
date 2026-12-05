import { AuthShell } from "~/components/auth/auth-shell";
import { LoginForm } from "~/components/login-form";
import { loginMetadata } from "~/seo";

export const metadata = loginMetadata;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectUrl = params?.redirect || "/dashboard";

  return (
    <AuthShell tab="login" redirectUrl={redirectUrl} headline="Your forms are waiting.">
      <LoginForm redirectUrl={redirectUrl} oauthError={params?.error} />
    </AuthShell>
  );
}
