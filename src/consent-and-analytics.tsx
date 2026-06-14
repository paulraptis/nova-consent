"use client";

import { GoogleConsentModeBridge, type GoogleConsentModeOptions } from "./google-consent-mode";
import { NovaConsentBanner, type NovaConsentBannerProps } from "./nova-consent-banner";
import { PostHogConsentBridge } from "./posthog-consent-bridge";

export type ConsentAndAnalyticsProps = NovaConsentBannerProps & {
  enabled?: boolean;
  posthogToken?: string;
  posthogHost?: string;
  capturePageview?: boolean;
  googleConsentModeEnabled?: boolean;
  googleConsentModeOptions?: GoogleConsentModeOptions;
};

export function ConsentAndAnalytics({
  enabled = true,
  posthogToken,
  posthogHost,
  capturePageview,
  googleConsentModeEnabled = false,
  googleConsentModeOptions,
  ...bannerProps
}: ConsentAndAnalyticsProps) {
  if (!enabled) return null;

  return (
    <>
      <NovaConsentBanner {...bannerProps} />
      <GoogleConsentModeBridge enabled={googleConsentModeEnabled} options={googleConsentModeOptions} />
      <PostHogConsentBridge token={posthogToken} host={posthogHost} capturePageview={capturePageview} />
    </>
  );
}
