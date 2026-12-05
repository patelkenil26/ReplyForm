import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HeroSection } from "~/components/landing/hero";
import { FieldMarquee } from "~/components/landing/field-marquee";
import { ProductShowcaseSection } from "~/components/landing/product-showcase";
import { HowItWorksSection } from "~/components/landing/how-it-works";
import { FeaturesGridSection } from "~/components/landing/features-grid";
import { UseCasesSection } from "~/components/landing/use-cases";
import { FaqSection } from "~/components/landing/faq-section";
import { CtaSection } from "~/components/landing/cta-section";

import { homeMetadata, SoftwareAppJsonLd, LandingFaqJsonLd } from "~/seo";

export const metadata = homeMetadata;

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("authentication-token")?.value;
  if (token) {
    redirect("/dashboard");
  }

  return (
    <>
      <SoftwareAppJsonLd />
      <LandingFaqJsonLd />
      <HeroSection />
      <FieldMarquee />
      <HowItWorksSection />
      <ProductShowcaseSection />
      <FeaturesGridSection />
      <UseCasesSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}
