import type { Metadata } from "next";
import { getPublicFormMetadata } from "~/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ form_id: string }>;
}): Promise<Metadata> {
  const { form_id } = await params;
  return getPublicFormMetadata(
    "Interactive Form",
    "Fill in this form on ReplyForm. Quick, clear and mobile friendly.",
    form_id,
  );
}

export default function FormRunnerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
