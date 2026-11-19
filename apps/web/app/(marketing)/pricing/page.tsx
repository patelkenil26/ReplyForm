import { PricingView } from "~/components/pricing/pricing-view";

import { pricingMetadata, BreadcrumbJsonLd, PricingProductJsonLd } from "~/seo";

export const metadata = pricingMetadata;

export default function PricingPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Pricing", path: "/pricing" },
        ]}
      />
      <PricingProductJsonLd />
      <PricingView />
    </>
  );
}
