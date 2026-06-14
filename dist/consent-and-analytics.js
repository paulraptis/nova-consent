"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { GoogleConsentModeBridge } from "./google-consent-mode";
import { NovaConsentBanner } from "./nova-consent-banner";
import { PostHogConsentBridge } from "./posthog-consent-bridge";
export function ConsentAndAnalytics({ enabled = true, posthogToken, posthogHost, capturePageview, googleConsentModeEnabled = false, googleConsentModeOptions, ...bannerProps }) {
    if (!enabled)
        return null;
    return (_jsxs(_Fragment, { children: [_jsx(NovaConsentBanner, { ...bannerProps }), _jsx(GoogleConsentModeBridge, { enabled: googleConsentModeEnabled, options: googleConsentModeOptions }), _jsx(PostHogConsentBridge, { token: posthogToken, host: posthogHost, capturePageview: capturePageview })] }));
}
//# sourceMappingURL=consent-and-analytics.js.map