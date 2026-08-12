import { type GoogleConsentModeOptions } from "./google-consent-mode";
import { type NovaCookiesManifest } from "./manifest";
import { type NovaConsentBannerProps } from "./nova-consent-banner";
import { type NovaPostHogConsentOptions } from "./posthog-consent-bridge";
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
export declare function ConsentAndAnalytics({ enabled, posthogToken, posthogHost, capturePageview, posthogOptions, googleConsentModeEnabled, googleConsentModeOptions, manifest, tcfBridgeEnabled, cmpMode: cmpModeProp, regionPolicy: regionPolicyProp, suppressInitialBanner: suppressInitialBannerProp, bannerCopy, preferencesCopy, aboutCopy, title, policyLinks, cookieDeclarations, cookieDeclarationLastUpdated, ...bannerProps }: ConsentAndAnalyticsProps): import("react").JSX.Element | null;
//# sourceMappingURL=consent-and-analytics.d.ts.map