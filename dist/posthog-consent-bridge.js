"use client";
import { useEffect } from "react";
import { analyticsConsentGranted, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";
export function PostHogConsentBridge({ token, host = "https://app.posthog.com", capturePageview = true }) {
    useEffect(() => {
        const projectToken = token ?? "";
        if (!projectToken)
            return;
        let client = null;
        let cancelled = false;
        let capturedPageview = false;
        async function enableAnalytics() {
            if (!analyticsConsentGranted() || cancelled) {
                client?.opt_out_capturing();
                return;
            }
            if (!client) {
                const posthogModule = await import("posthog-js");
                if (cancelled || !analyticsConsentGranted())
                    return;
                client = posthogModule.default;
                client.init(projectToken, {
                    api_host: host,
                    autocapture: false,
                    capture_pageview: false,
                    disable_session_recording: true,
                    mask_all_text: true,
                    mask_all_element_attributes: true,
                    mask_personal_data_properties: true,
                    opt_out_capturing_by_default: true,
                    opt_out_persistence_by_default: true,
                    respect_dnt: true
                });
            }
            client.opt_in_capturing();
            if (capturePageview && !capturedPageview) {
                client.capture("$pageview");
                capturedPageview = true;
            }
        }
        function syncConsent() {
            void enableAnalytics();
        }
        window.addEventListener(NOVA_CONSENT_READY_EVENT, syncConsent);
        window.addEventListener(NOVA_CONSENT_CHANGED_EVENT, syncConsent);
        syncConsent();
        return () => {
            cancelled = true;
            window.removeEventListener(NOVA_CONSENT_READY_EVENT, syncConsent);
            window.removeEventListener(NOVA_CONSENT_CHANGED_EVENT, syncConsent);
        };
    }, [capturePageview, host, token]);
    return null;
}
//# sourceMappingURL=posthog-consent-bridge.js.map