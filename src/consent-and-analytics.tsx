"use client";

import {
  getDefaultNovaConsentRegionPolicy,
  type NovaConsentCmpMode
} from "./consent";
import { GoogleConsentModeBridge, type GoogleConsentModeOptions } from "./google-consent-mode";
import {
  createNovaPolicyLinksFromManifest,
  type NovaCookiesManifest
} from "./manifest";
import { NovaConsentBanner, type NovaConsentBannerProps } from "./nova-consent-banner";
import { PostHogConsentBridge, type NovaPostHogConsentOptions } from "./posthog-consent-bridge";
import { NovaTcfBridge, type NovaTcfCmpMode } from "./tcf-bridge";

export type ConsentAndAnalyticsProps = NovaConsentBannerProps & {
  enabled?: boolean;
  posthogToken?: string;
  posthogHost?: string;
  capturePageview?: boolean;
  posthogOptions?: NovaPostHogConsentOptions;
  googleConsentModeEnabled?: boolean;
  googleConsentModeOptions?: GoogleConsentModeOptions;
  manifest?: NovaCookiesManifest;
  tcfBridgeEnabled?: boolean;
};

export function ConsentAndAnalytics({
  enabled = true,
  posthogToken,
  posthogHost,
  capturePageview,
  posthogOptions,
  googleConsentModeEnabled = false,
  googleConsentModeOptions,
  manifest,
  tcfBridgeEnabled,
  cmpMode: cmpModeProp,
  regionPolicy: regionPolicyProp,
  suppressInitialBanner: suppressInitialBannerProp,
  bannerCopy,
  preferencesCopy,
  aboutCopy,
  title,
  policyLinks,
  cookieDeclarations,
  cookieDeclarationLastUpdated,
  ...bannerProps
}: ConsentAndAnalyticsProps) {
  if (!enabled) return null;

  const cmpMode = cmpModeProp ?? manifest?.cmpMode ?? "nova";
  const regionPolicy = regionPolicyProp ?? manifest?.regionPolicy ?? getDefaultNovaConsentRegionPolicy(cmpMode);
  const tcfCmpMode = getTcfCmpMode(cmpMode);
  const suppressInitialBanner = suppressInitialBannerProp ?? Boolean(tcfCmpMode);
  const manifestPolicyLinks = manifest ? createNovaPolicyLinksFromManifest(manifest, bannerProps.locale) : undefined;

  return (
    <>
      <NovaConsentBanner
        {...bannerProps}
        cmpMode={cmpMode}
        regionPolicy={regionPolicy}
        suppressInitialBanner={suppressInitialBanner}
        bannerCopy={bannerCopy ?? manifest?.copy.bannerCopy}
        preferencesCopy={preferencesCopy ?? manifest?.copy.preferencesCopy}
        aboutCopy={aboutCopy ?? manifest?.copy.aboutCopy}
        title={title ?? manifest?.copy.bannerTitle}
        policyLinks={policyLinks ?? manifestPolicyLinks}
        cookieDeclarations={cookieDeclarations ?? manifest?.cookieDeclarations}
        cookieDeclarationLastUpdated={cookieDeclarationLastUpdated ?? manifest?.cookieDeclarationLastUpdated}
      />
      <GoogleConsentModeBridge enabled={googleConsentModeEnabled} options={googleConsentModeOptions} />
      {tcfCmpMode ? <NovaTcfBridge cmpMode={tcfCmpMode} enabled={tcfBridgeEnabled ?? true} /> : null}
      <PostHogConsentBridge
        token={posthogToken}
        host={posthogHost}
        capturePageview={capturePageview}
        options={posthogOptions}
      />
    </>
  );
}

function getTcfCmpMode(cmpMode: NovaConsentCmpMode): NovaTcfCmpMode | null {
  return cmpMode === "google_publisher_tcf" || cmpMode === "external_certified_tcf" ? cmpMode : null;
}
