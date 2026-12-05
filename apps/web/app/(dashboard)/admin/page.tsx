"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "~/components/common/page-header";
import { FeatureOff } from "~/components/common/feature-off";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Skeleton } from "~/components/ui/skeleton";
import { Switch } from "~/components/ui/switch";
import { useIsAdmin, type FeatureKey } from "~/hooks/api/features";
import { trpc } from "~/trpc/client";

/** Switching these off stops real people in their tracks, so ask first. */
const CONFIRM_BEFORE_OFF: FeatureKey[] = ["signups", "formCreation", "formResponses"];

export default function AdminPage() {
  const { isAdmin, isLoading: checking } = useIsAdmin();
  const utils = trpc.useUtils();
  const { data: features, isLoading } = trpc.admin.listFeatures.useQuery(undefined, {
    enabled: isAdmin,
  });
  const [pendingOff, setPendingOff] = useState<{ key: FeatureKey; label: string } | null>(null);

  const setFeature = trpc.admin.setFeature.useMutation({
    onSuccess: async (_result, { key, enabled }) => {
      await Promise.all([utils.admin.listFeatures.invalidate(), utils.admin.features.invalidate()]);
      const label = features?.find((f) => f.key === key)?.label ?? key;
      toast.success(`${label} turned ${enabled ? "on" : "off"}`);
    },
    onError: (err) => toast.error(err.message),
  });

  const offCount = features?.filter((f) => !f.enabled).length ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-3.5 sm:p-6 lg:p-8">
      <PageHeader
        title="Admin"
        description={
          !isAdmin
            ? "Controls for the whole website."
            : offCount === 0
              ? "Turn features on or off for everyone. All features are on."
              : `Turn features on or off for everyone. ${offCount} turned off.`
        }
      />

      {checking || (isAdmin && isLoading) ? (
        <Skeleton className="h-72 w-full rounded-3xl" />
      ) : !isAdmin ? (
        <FeatureOff
          title="Admin access only"
          description="Your account is not on the admin list for this website."
        />
      ) : (
        [...new Set(features?.map((f) => f.group))].map((group) => (
          <section key={group} className="flex flex-col gap-2">
            <h2 className="px-1 text-sm font-semibold text-muted-foreground">{group}</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
              {features
                ?.filter((f) => f.group === group)
                .map((f) => (
                  <li key={f.key} className="flex items-center justify-between gap-4 p-5">
                    <label htmlFor={`feature-${f.key}`} className="min-w-0 cursor-pointer">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                        {f.label}
                        {!f.enabled && (
                          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs text-destructive">
                            Off
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {f.description}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {f.enforcedOn === "server"
                          ? "Blocked on the server"
                          : "Hidden from the screens"}
                        {f.updatedAt && ` · changed ${new Date(f.updatedAt).toLocaleString()}`}
                      </span>
                    </label>
                    <Switch
                      id={`feature-${f.key}`}
                      checked={f.enabled}
                      disabled={setFeature.isPending}
                      onCheckedChange={(enabled) => {
                        if (!enabled && CONFIRM_BEFORE_OFF.includes(f.key)) {
                          setPendingOff({ key: f.key, label: f.label });
                          return;
                        }
                        setFeature.mutate({ key: f.key, enabled });
                      }}
                    />
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}

      <AlertDialog open={!!pendingOff} onOpenChange={(open) => !open && setPendingOff(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Turn off “{pendingOff?.label}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This takes effect for everyone using the website right away. You can turn it back on
              at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it on</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingOff) setFeature.mutate({ key: pendingOff.key, enabled: false });
                setPendingOff(null);
              }}
            >
              Turn off
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
