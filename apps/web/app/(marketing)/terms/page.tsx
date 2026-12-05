import { LegalPage } from "~/components/marketing/legal-page";

import { termsMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = termsMetadata;

const SUPPORT_EMAIL = "support@replyform.kenilpatel.in";

export default function TermsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Terms of Service", path: "/terms" },
        ]}
      />
      <LegalPage
        eyebrow="Agreement"
        title="Terms of Service"
        updated="Last updated: October 2026 · Effective immediately"
        sections={[
          {
            id: "acceptance",
            title: "Acceptance of Terms",
            body: (
              <p>
                By accessing or using ReplyForm (&quot;the Service&quot;), you agree to be bound by
                these Terms of Service. If you do not agree to these terms, you may not access or
                use the Service.
              </p>
            ),
          },
          {
            id: "accounts",
            title: "Account Registration & Security",
            body: (
              <p>
                You must provide accurate and complete information when registering. You are
                responsible for safeguarding your sign-in credentials, and for any activities or
                actions under your account.
              </p>
            ),
          },
          {
            id: "acceptable-use",
            title: "Acceptable Use Policy",
            body: (
              <p>
                You agree not to use ReplyForm to collect sensitive personal information without
                authorization, engage in phishing or deceptive practices, distribute malware, or
                violate any applicable local or international laws. We reserve the right to suspend
                or terminate accounts that violate this policy.
              </p>
            ),
          },
          {
            id: "subscriptions",
            title: "Free & Paid Subscriptions",
            body: (
              <p>
                ReplyForm offers both a free tier and paid tiers. Free accounts are subject to
                monthly response and active form limits as displayed on our Pricing page. Paid plans
                are billed according to your selected billing interval (monthly or annual). You may
                cancel your subscription at any time.
              </p>
            ),
          },
          {
            id: "liability",
            title: "Limitation of Liability",
            body: (
              <p>
                The Service is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis.
                ReplyForm makes no warranties that the service will meet your specific requirements
                or be uninterrupted, secure, or error-free.
              </p>
            ),
          },
          {
            id: "contact",
            title: "Contact Information",
            body: (
              <p>
                For questions regarding these Terms, please email us at{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
