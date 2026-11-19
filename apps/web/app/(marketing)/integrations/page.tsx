import { IntegrationsView } from "~/components/integrations/integrations-view";

import { integrationsMetadata, BreadcrumbJsonLd } from "~/seo";

export const metadata = integrationsMetadata;

export default function IntegrationsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Integrations", path: "/integrations" },
        ]}
      />
      <IntegrationsView />
    </>
  );
}
