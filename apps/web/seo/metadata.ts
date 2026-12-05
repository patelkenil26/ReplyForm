import type { Metadata } from "next";
import { SITE_CONFIG } from "./site-seo.config";

interface CreateMetadataOptions {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  ogType?: "website" | "article";
  image?: string;
}

/**
 * Universal Metadata Factory for Next.js App Router
 * Ensures every page gets high-ranking Google SEO tags, canonical URL,
 * author authority for Kenil Patel, Twitter cards, and OpenGraph data.
 */
export function createSeoMetadata({
  title,
  description,
  path = "",
  keywords = [],
  noIndex = false,
  ogType = "website",
  image = SITE_CONFIG.images.ogDefault,
}: CreateMetadataOptions): Metadata {
  const canonicalUrl = `${SITE_CONFIG.url}${path}`;
  const allKeywords = Array.from(new Set([...keywords, ...SITE_CONFIG.keywords]));

  return {
    title,
    description,
    keywords: allKeywords,
    authors: [{ name: SITE_CONFIG.author.name, url: SITE_CONFIG.author.url }],
    creator: SITE_CONFIG.author.name,
    publisher: SITE_CONFIG.legalName,
    metadataBase: new URL(SITE_CONFIG.url),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      type: ogType,
      images: [
        {
          url: image,
          width: SITE_CONFIG.images.ogWidth,
          height: SITE_CONFIG.images.ogHeight,
          alt: `${title} - ReplyForm by Kenil Patel`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: SITE_CONFIG.author.twitter,
      images: [image],
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
    verification: {
      google: SITE_CONFIG.googleSiteVerification,
    },
  };
}

// ----------------------------------------------------------------------
// PRESET PAGE METADATA CONFIGURATIONS
// (Import directly in pages - zero boilerplate or clutter)
// ----------------------------------------------------------------------

/** Root App Metadata with Title Template */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "Form Builder | ReplyForm by Kenil Patel",
    template: "%s | ReplyForm",
  },
  description: SITE_CONFIG.description,
  keywords: [...SITE_CONFIG.keywords],
  authors: [{ name: SITE_CONFIG.author.name, url: SITE_CONFIG.author.url }],
  creator: SITE_CONFIG.author.name,
  publisher: SITE_CONFIG.legalName,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  verification: {
    google: SITE_CONFIG.googleSiteVerification,
  },
};

/** Homepage (Landing Page) Metadata */
export const homeMetadata: Metadata = createSeoMetadata({
  title: "Form Builder | ReplyForm by Kenil Patel",
  description:
    "Build forms, surveys and quizzes with drag and drop. 14 input field types, instant QR codes, and live analytics. Try free.",
  path: "",
  keywords: [
    "replyform kenil patel",
    "form builder free",
    "typeform alternative open source",
    "google forms alternative modern",
  ],
});

/** Templates Gallery Page Metadata */
export const templatesMetadata: Metadata = createSeoMetadata({
  title: "Free Form & Survey Templates | ReplyForm",
  description:
    "Free form templates for customer feedback, event RSVPs, job applications, and quizzes. Preview and clone to your account in 1 click.",
  path: "/templates",
  keywords: [
    "free form templates",
    "survey templates",
    "event rsvp template",
    "job application form template",
    "customer feedback template",
  ],
});

/** Pricing Page Metadata */
export const pricingMetadata: Metadata = createSeoMetadata({
  title: "ReplyForm Pricing: Free Starter & Pro Plans | ReplyForm",
  description:
    "Transparent pricing for creators, marketers, and fast-growing teams. Start free with 250 responses, or unlock unlimited forms and 10,000 responses with Pro.",
  path: "/pricing",
  keywords: [
    "replyform pricing",
    "typeform alternative cheap",
    "free form builder",
    "pro form builder plan",
  ],
});

/** Features Page Metadata */
export const featuresMetadata: Metadata = createSeoMetadata({
  title: "ReplyForm Features: 14 Input Types, QR Studio & Logic | ReplyForm",
  description:
    "Explore the complete ReplyForm feature suite: 14 field types, keyboard-first navigation, print-ready QR codes, and password gating.",
  path: "/features",
  keywords: [
    "conversational form features",
    "typeform alternative features",
    "qr code form generator",
    "keyboard navigation form builder",
  ],
});

/** Integrations Page Metadata */
export const integrationsMetadata: Metadata = createSeoMetadata({
  title: "ReplyForm Integrations: Next.js, Webflow & Real-Time Webhooks | ReplyForm",
  description:
    "Embed conversational forms anywhere with 1-line snippets for Next.js, React, Webflow, and HTML. Real-time webhooks and instant Google Sheets export.",
  path: "/integrations",
  keywords: [
    "nextjs form embed",
    "webflow form embed",
    "form webhooks",
    "form google sheets export",
  ],
});

/** Sign In Page Metadata (NoIndex to avoid duplicate query noise) */
export const loginMetadata: Metadata = createSeoMetadata({
  title: "Sign In | ReplyForm",
  description:
    "Sign in to your ReplyForm account to create, publish, and manage conversational forms.",
  path: "/login",
  noIndex: true,
});

/** Sign Up Page Metadata */
export const signupMetadata: Metadata = createSeoMetadata({
  title: "Sign Up Free: Build Conversational Forms | ReplyForm",
  description:
    "Create your free ReplyForm account in minutes. Build forms with no credit card required.",
  path: "/signup",
});

/** Terms of Service Page Metadata */
export const termsMetadata: Metadata = createSeoMetadata({
  title: "Terms of Service | ReplyForm",
  description: "Read the Terms of Service governing your use of ReplyForm's form builder.",
  path: "/terms",
});

/** Privacy Policy Page Metadata */
export const privacyMetadata: Metadata = createSeoMetadata({
  title: "Privacy Policy | ReplyForm",
  description:
    "Read ReplyForm's Privacy Policy regarding data protection, response storage, and privacy rights.",
  path: "/privacy",
});

/** Dynamic Form Public Metadata Generator */
export function getPublicFormMetadata(
  formTitle?: string | null,
  formDescription?: string | null,
  slugOrId?: string,
): Metadata {
  const displayTitle = formTitle ? `${formTitle} • ReplyForm` : "Online Form • ReplyForm";
  const displayDesc =
    formDescription ||
    "Complete this conversational form on ReplyForm. Quick, responsive, and mobile-friendly.";
  const path = slugOrId ? `/form/${slugOrId}` : "";

  return createSeoMetadata({
    title: displayTitle,
    description: displayDesc,
    path,
  });
}
