import { AuthShell } from "~/components/auth/auth-shell";
import { SignupForm } from "~/components/signup-form";
import { signupMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = signupMetadata;

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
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
      <AuthShell switchPrompt={{ text: "Already registered?", label: "Sign in", href: "/login" }}>
        <SignupForm redirectUrl={redirectUrl} />
      </AuthShell>
    </>
  );
}
