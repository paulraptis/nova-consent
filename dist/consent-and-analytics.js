"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { getDefaultNovaConsentRegionPolicy } from "./consent";
import { GoogleConsentModeBridge } from "./google-consent-mode";
import { createNovaPolicyLinksFromManifest } from "./manifest";
import { NovaConsentBanner } from "./nova-consent-banner";
import { PostHogConsentBridge } from "./posthog-consent-bridge";
import { NovaTcfBridge } from "./tcf-bridge";
export function ConsentAndAnalytics({ enabled = true, posthogToken, posthogHost, capturePageview, posthogOptions, googleConsentModeEnabled = false, googleConsentModeOptions, manifest, tcfBridgeEnabled, cmpMode: cmpModeProp, regionPolicy: regionPolicyProp, suppressInitialBanner: suppressInitialBannerProp, bannerCopy, preferencesCopy, aboutCopy, title, policyLinks, cookieDeclarations, cookieDeclarationLastUpdated, ...bannerProps }) {
    if (!enabled)
        return null;
    const cmpMode = cmpModeProp ?? manifest?.cmpMode ?? "nova";
    const regionPolicy = regionPolicyProp ?? manifest?.regionPolicy ?? getDefaultNovaConsentRegionPolicy(cmpMode);
    const tcfCmpMode = getTcfCmpMode(cmpMode);
    const suppressInitialBanner = suppressInitialBannerProp ?? Boolean(tcfCmpMode);
    const manifestPolicyLinks = manifest ? createNovaPolicyLinksFromManifest(manifest, bannerProps.locale) : undefined;
    return (_jsxs(_Fragment, { children: [_jsx(NovaConsentBanner, { ...bannerProps, cmpMode: cmpMode, regionPolicy: regionPolicy, suppressInitialBanner: suppressInitialBanner, bannerCopy: bannerCopy ?? manifest?.copy.bannerCopy, preferencesCopy: preferencesCopy ?? manifest?.copy.preferencesCopy, aboutCopy: aboutCopy ?? manifest?.copy.aboutCopy, title: title ?? manifest?.copy.bannerTitle, policyLinks: policyLinks ?? manifestPolicyLinks, cookieDeclarations: cookieDeclarations ?? manifest?.cookieDeclarations, cookieDeclarationLastUpdated: cookieDeclarationLastUpdated ?? manifest?.cookieDeclarationLastUpdated }), _jsx(GoogleConsentModeBridge, { enabled: googleConsentModeEnabled, options: googleConsentModeOptions }), tcfCmpMode ? _jsx(NovaTcfBridge, { cmpMode: tcfCmpMode, enabled: tcfBridgeEnabled ?? true }) : null, _jsx(PostHogConsentBridge, { token: posthogToken, host: posthogHost, capturePageview: capturePageview, options: posthogOptions })] }));
}
function getTcfCmpMode(cmpMode) {
    return cmpMode === "google_publisher_tcf" || cmpMode === "external_certified_tcf" ? cmpMode : null;
}
//# sourceMappingURL=consent-and-analytics.js.map