import { FeaturesView } from "~/components/features/features-view";

import { featuresMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = featuresMetadata;

export default function FeaturesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Features", path: "/features" },
        ]}
      />
      <FeaturesView />
    </>
  );
}
