import type { Metadata } from "next";
import "@fontsource-variable/onest";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { GlobalProviders } from "~/providers/global";
import { rootMetadata, OrganizationJsonLd, PersonAuthorJsonLd, WebSiteJsonLd } from "~/seo";

export const metadata: Metadata = rootMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="nK49TVdG5f6Pt7-HortuxiuJZS3FSCk9MUnfLBzjE9I"
        />
        <link
          rel="search"
          type="application/opensearchdescription+xml"
          title="ReplyForm"
          href="/opensearch.xml"
        />
        <link rel="author" href="https://kenilpatel.in" />
        <OrganizationJsonLd />
        <PersonAuthorJsonLd />
        <WebSiteJsonLd />
      </head>
      <body suppressHydrationWarning>
        <GlobalProviders>{children}</GlobalProviders>
      </body>
    </html>
  );
}
