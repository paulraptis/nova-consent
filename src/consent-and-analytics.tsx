"use client";

import { NovaConsentBanner, type NovaConsentBannerProps } from "./nova-consent-banner";
import { PostHogConsentBridge } from "./posthog-consent-bridge";

export type ConsentAndAnalyticsProps = NovaConsentBannerProps & {
  enabled?: boolean;
  posthogToken?: string;
  posthogHost?: string;
  capturePageview?: boolean;
};

export function ConsentAndAnalytics({ enabled = true, posthogToken, posthogHost, capturePageview, ...bannerProps }: ConsentAndAnalyticsProps) {
  if (!enabled) return null;

  return (
    <>
      <NovaConsentBanner {...bannerProps} />
      <PostHogConsentBridge token={posthogToken} host={posthogHost} capturePageview={capturePageview} />
    </>
  );
}
