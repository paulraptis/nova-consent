"use client";

import { useEffect, useRef } from "react";
import type { PostHog } from "posthog-js";
import { analyticsConsentGranted, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";

type PostHogClient = PostHog;

export type PostHogConsentBridgeProps = {
  token?: string;
  host?: string;
  capturePageview?: boolean;
  options?: NovaPostHogConsentOptions;
};

export type NovaPostHogConsentOptions = {
  autocapture?: boolean;
  capturePageleave?: boolean;
  captureExceptions?: boolean;
  capturePerformance?: boolean;
  sessionReplay?: boolean;
  maskAllText?: boolean;
  maskAllElementAttributes?: boolean;
  maskAllInputs?: boolean;
  maskTextSelector?: string;
  blockSelector?: string;
  beforeSend?: (event: Record<string, unknown> | null) => Record<string, unknown> | null;
};

function browserPrivacySignalEnabled() {
  if (typeof navigator === "undefined") return false;
  const privacyNavigator = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  return privacyNavigator.globalPrivacyControl === true
    || navigator.doNotTrack === "1"
    || privacyNavigator.msDoNotTrack === "1";
}

export function PostHogConsentBridge({
  token,
  host = "https://app.posthog.com",
  capturePageview = true,
  options = {}
}: PostHogConsentBridgeProps) {
  const optionsRef = useRef(options);

  useEffect(() => {
    const projectToken = token ?? "";
    if (!projectToken) return;
    const configured = optionsRef.current;

    let client: PostHogClient | null = null;
    let cancelled = false;
    let capturedPageview = false;

    async function enableAnalytics() {
      if (!analyticsConsentGranted() || browserPrivacySignalEnabled() || cancelled) {
        client?.stopSessionRecording();
        client?.opt_out_capturing();
        return;
      }

      if (!client) {
        const posthogModule = await import("posthog-js");
        if (cancelled || !analyticsConsentGranted() || browserPrivacySignalEnabled()) return;
        client = posthogModule.default;
        client.init(projectToken, {
          api_host: host,
          autocapture: configured.autocapture ?? false,
          capture_pageview: false,
          capture_pageleave: configured.capturePageleave ?? false,
          capture_exceptions: configured.captureExceptions ?? false,
          capture_performance: configured.capturePerformance ?? false,
          disable_session_recording: !(configured.sessionReplay ?? false),
          enable_recording_console_log: false,
          mask_all_text: configured.maskAllText ?? true,
          mask_all_element_attributes: configured.maskAllElementAttributes ?? true,
          mask_personal_data_properties: true,
          opt_out_capturing_by_default: true,
          opt_out_persistence_by_default: true,
          person_profiles: "identified_only",
          respect_dnt: true,
          session_recording: {
            maskAllInputs: configured.maskAllInputs ?? true,
            maskTextSelector: configured.maskTextSelector,
            blockSelector: configured.blockSelector,
            recordCrossOriginIframes: false
          },
          before_send: configured.beforeSend as never
        });
      }

      client.opt_in_capturing();
      if (configured.sessionReplay) client.startSessionRecording();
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
