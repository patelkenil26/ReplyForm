import { IconPlugConnectedX } from "@tabler/icons-react";

/** Shown in place of a feature an admin has switched off. */
export function FeatureOff({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-12 text-center">
      <IconPlugConnectedX className="size-8 text-muted-foreground" />
      <p className="text-base font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
