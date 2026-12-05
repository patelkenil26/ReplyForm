import { useEffect, useSyncExternalStore } from "react";
import type { inferRouterOutputs } from "@trpc/server";
import type { ServerRouter } from "@repo/trpc/client";
import { trpc } from "~/trpc/client";

export type FeatureKey = keyof inferRouterOutputs<ServerRouter>["admin"]["features"];

const CACHE_KEY = "replyform:features";
const noSubscribe = () => () => {};

/**
 * Admin switches. The last answer is remembered in the browser, so a switched-off
 * feature does not flash up on the next page load. Unknown counts as on; the server
 * enforces the real rules either way.
 */
export const useFeatures = () => {
  const { data } = trpc.admin.features.useQuery(undefined, { staleTime: 30 * 1000 });
  const cached = useSyncExternalStore(
    noSubscribe,
    () => window.localStorage.getItem(CACHE_KEY),
    () => null,
  );

  useEffect(() => {
    if (data) window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  }, [data]);

  let flags: Partial<Record<FeatureKey, boolean>> | undefined = data;
  if (!flags && cached) {
    try {
      flags = JSON.parse(cached);
    } catch {
      flags = undefined;
    }
  }
  return (key: FeatureKey) => flags?.[key] ?? true;
};

/** Only used to show or hide the admin menu; the server checks every admin call itself. */
export const useIsAdmin = (enabled = true) => {
  const { data, isLoading } = trpc.admin.me.useQuery(undefined, {
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  return { isAdmin: data?.isAdmin ?? false, isLoading };
};
