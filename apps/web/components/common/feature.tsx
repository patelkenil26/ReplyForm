"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFeatures, type FeatureKey } from "~/hooks/api/features";

interface FeatureProps {
  /** With a list, the content shows when at least one of them is on. */
  name: FeatureKey | FeatureKey[];
  /** Show it whatever the switch says, e.g. a signed-in person's Dashboard link. */
  always?: boolean;
  /** Where to send people who open a page whose feature is off. */
  redirectTo?: string;
  children: React.ReactNode;
}

/** Renders nothing when an admin has switched the feature off. */
export function Feature({ name, always, redirectTo, children }: FeatureProps) {
  const isOn = useFeatures();
  const router = useRouter();
  const visible = always || (Array.isArray(name) ? name : [name]).some((key) => isOn(key));

  useEffect(() => {
    if (!visible && redirectTo) router.replace(redirectTo);
  }, [visible, redirectTo, router]);

  return visible ? <>{children}</> : null;
}
