import { Feature } from "~/components/common/feature";
import { AuthShell } from "~/components/auth/auth-shell";
import { SignupForm } from "~/components/signup-form";
import { signupMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = signupMetadata;

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectUrl = params?.redirect || "/dashboard";

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Sign Up", path: "/signup" },
        ]}
      />
      <Feature name="signups" redirectTo="/login">
        <AuthShell tab="signup" redirectUrl={redirectUrl}>
          <SignupForm redirectUrl={redirectUrl} oauthError={params?.error} />
        </AuthShell>
      </Feature>
    </>
  );
}
