import { type GoogleConsentModeOptions } from "./google-consent-mode";
import { type NovaConsentBannerProps } from "./nova-consent-banner";
export type ConsentAndAnalyticsProps = NovaConsentBannerProps & {
    enabled?: boolean;
    posthogToken?: string;
    posthogHost?: string;
    capturePageview?: boolean;
    googleConsentModeEnabled?: boolean;
    googleConsentModeOptions?: GoogleConsentModeOptions;
};
export declare function ConsentAndAnalytics({ enabled, posthogToken, posthogHost, capturePageview, googleConsentModeEnabled, googleConsentModeOptions, ...bannerProps }: ConsentAndAnalyticsProps): import("react").JSX.Element | null;
//# sourceMappingURL=consent-and-analytics.d.ts.map