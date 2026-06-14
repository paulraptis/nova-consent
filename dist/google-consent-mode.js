"use client";
import { useEffect } from "react";
import { createNovaConsentForRegion, getDefaultNovaConsentRegionPolicy, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";
const defaultGoogleConsentModeOptions = {
    adsDataRedaction: true,
    urlPassthrough: false,
    waitForUpdate: 500
};
export function mapNovaConsentToGoogleConsentMode(consent) {
    const categories = "categories" in consent ? consent.categories : consent;
    const analyticsState = categories.analytics ? "granted" : "denied";
    const marketingState = categories.marketing ? "granted" : "denied";
    const preferencesState = categories.preferences ? "granted" : "denied";
    return {
        ad_storage: marketingState,
        analytics_storage: analyticsState,
        ad_user_data: marketingState,
        ad_personalization: marketingState,
        functionality_storage: preferencesState,
        personalization_storage: preferencesState,
        security_storage: "granted"
    };
}
export function createGoogleConsentModePayload(consent, command = "update", options = {}) {
    const resolvedOptions = {
        ...defaultGoogleConsentModeOptions,
        ...options
    };
    const payload = {
        ...mapNovaConsentToGoogleConsentMode(consent),
        ads_data_redaction: resolvedOptions.adsDataRedaction,
        url_passthrough: resolvedOptions.urlPassthrough
    };
    if (command === "default") {
        payload.wait_for_update = resolvedOptions.waitForUpdate;
    }
    return payload;
}
export function createGoogleConsentModeDefault(countryCode, options = {}) {
    const { regionPolicy = getDefaultNovaConsentRegionPolicy("nova"), ...consentModeOptions } = options;
    return createGoogleConsentModePayload(createNovaConsentForRegion(countryCode, { regionPolicy }), "default", consentModeOptions);
}
export function createGoogleConsentModeDefaultScript(countryCode, options) {
    const payload = JSON.stringify(createGoogleConsentModeDefault(countryCode, options));
    return [
        "window.dataLayer = window.dataLayer || [];",
        "window.gtag = window.gtag || function(){ window.dataLayer.push(Array.prototype.slice.call(arguments)); };",
        `window.gtag("consent", "default", ${payload});`
    ].join("\n");
}
export function applyGoogleConsentMode(consent, command = "update", options) {
    if (typeof window === "undefined") {
        return createGoogleConsentModePayload(consent, command, options);
    }
    const gtag = ensureGtag();
    const payload = createGoogleConsentModePayload(consent, command, options);
    gtag("consent", command, payload);
    return payload;
}
export function GoogleConsentModeBridge({ enabled = true, updateOnReady = true, options }) {
    useEffect(() => {
        if (!enabled)
            return;
        function updateFromReady() {
            const consent = window.NovaConsent;
            if (!consent || consent.basis === "default_deny" || !updateOnReady)
                return;
            applyGoogleConsentMode(consent, "update", options);
        }
        function updateFromChange(event) {
            const consent = event instanceof CustomEvent ? event.detail : window.NovaConsent;
            if (!consent)
                return;
            applyGoogleConsentMode(consent, "update", options);
        }
        window.addEventListener(NOVA_CONSENT_READY_EVENT, updateFromReady);
        window.addEventListener(NOVA_CONSENT_CHANGED_EVENT, updateFromChange);
        updateFromReady();
        return () => {
            window.removeEventListener(NOVA_CONSENT_READY_EVENT, updateFromReady);
            window.removeEventListener(NOVA_CONSENT_CHANGED_EVENT, updateFromChange);
        };
    }, [enabled, options, updateOnReady]);
    return null;
}
function ensureGtag() {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = window.gtag ?? ((...args) => {
        window.dataLayer?.push(args);
    });
    return window.gtag;
}
//# sourceMappingURL=google-consent-mode.js.map