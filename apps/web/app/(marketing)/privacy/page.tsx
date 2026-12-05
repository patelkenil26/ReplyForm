import { LegalPage } from "~/components/marketing/legal-page";

import { privacyMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = privacyMetadata;

const SUPPORT_EMAIL = "support@replyform.kenilpatel.in";

export default function PrivacyPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Privacy Policy", path: "/privacy" },
        ]}
      />
      <LegalPage
        eyebrow="Legal & Security"
        title="Privacy Policy"
        updated="Last updated: October 2026 · Effective immediately"
        sections={[
          {
            id: "introduction",
            title: "Introduction",
            body: (
              <p>
                At ReplyForm (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;), we are committed to
                respecting and protecting the privacy of both our account holders
                (&quot;Creators&quot;) and the individuals responding to forms created using our
                service (&quot;Respondents&quot;).
              </p>
            ),
          },
          {
            id: "information",
            title: "Information We Collect",
            body: (
              <>
                <p>
                  <strong>For Creators:</strong> When you sign up, we collect your name and email
                  address. Sign-in is handled by ChaiAuth, our identity provider, which also records
                  basic sign-in details such as device, browser and approximate location to keep
                  accounts safe. We also collect metadata about forms you create, publish, or
                  archive.
                </p>
                <p>
                  <strong>For Form Respondents:</strong> When you submit a form powered by
                  ReplyForm, we collect only the answers you provide in the form fields, along with
                  technical submission metadata (timestamp, completion time) necessary to ensure
                  security and prevent spam. We do not sell your personal data or answers to third
                  parties.
                </p>
              </>
            ),
          },
          {
            id: "use",
            title: "How We Use Information",
            body: (
              <>
                <p>We use collected data solely to:</p>
                <ul>
                  <li>Provide, maintain, and improve the conversational form service.</li>
                  <li>Display responses and real-time analytics to the authorized form creator.</li>
                  <li>Prevent abusive activity, bot attacks, and automated spam.</li>
                  <li>
                    Send transactional notifications (such as password reset links or response
                    alerts).
                  </li>
                </ul>
              </>
            ),
          },
          {
            id: "security",
            title: "Data Storage & Security",
            body: (
              <p>
                All network communication is strictly encrypted using TLS 1.3 encryption in transit.
                Passwords and sensitive parameters are cryptographically hashed using
                industry-standard hashing algorithms. Database backups are taken regularly and
                stored securely.
              </p>
            ),
          },
          {
            id: "ownership",
            title: "Data Ownership & Export",
            body: (
              <p>
                You retain full ownership of all forms and submission data collected in your
                workspace. You can export your data in CSV or JSON format at any time from your
                Creator Dashboard, or delete forms and submissions permanently.
              </p>
            ),
          },
          {
            id: "contact",
            title: "Contact Us",
            body: (
              <p>
                If you have questions about this Privacy Policy or your data, please contact our
                support team at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
