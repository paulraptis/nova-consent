import { type NovaConsentBannerProps } from "./nova-consent-banner";
export type ConsentAndAnalyticsProps = NovaConsentBannerProps & {
    enabled?: boolean;
    posthogToken?: string;
    posthogHost?: string;
    capturePageview?: boolean;
};
export declare function ConsentAndAnalytics({ enabled, posthogToken, posthogHost, capturePageview, ...bannerProps }: ConsentAndAnalyticsProps): import("react").JSX.Element | null;
//# sourceMappingURL=consent-and-analytics.d.ts.map