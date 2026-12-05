import { Feature } from "~/components/common/feature";
import { TemplatesView } from "~/components/templates/templates-view";

import { templatesMetadata, BreadcrumbJsonLd, TemplatesCollectionJsonLd } from "~/seo";

export const metadata = templatesMetadata;

export default function PublicTemplatesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "" },
          { name: "Templates", path: "/templates" },
        ]}
      />
      <TemplatesCollectionJsonLd />
      <Feature name="publicTemplates" redirectTo="/">
        <TemplatesView />
      </Feature>
    </>
  );
}
