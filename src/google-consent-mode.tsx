"use client";

import { useEffect } from "react";
import {
  createNovaConsentForRegion,
  getDefaultNovaConsentRegionPolicy,
  NOVA_CONSENT_CHANGED_EVENT,
  NOVA_CONSENT_READY_EVENT,
  type NovaConsentCategories,
  type NovaConsentRegionPolicy,
  type NovaStoredConsent
} from "./consent";

export type GoogleConsentModeStorageState = "granted" | "denied";

export type GoogleConsentModeState = {
  ad_storage: GoogleConsentModeStorageState;
  analytics_storage: GoogleConsentModeStorageState;
  ad_user_data: GoogleConsentModeStorageState;
  ad_personalization: GoogleConsentModeStorageState;
  functionality_storage: GoogleConsentModeStorageState;
  personalization_storage: GoogleConsentModeStorageState;
  security_storage: "granted";
};

export type GoogleConsentModeOptions = {
  adsDataRedaction?: boolean;
  urlPassthrough?: boolean;
  waitForUpdate?: number;
};

export type GoogleConsentModeDefaultOptions = GoogleConsentModeOptions & {
  regionPolicy?: NovaConsentRegionPolicy;
};

export type GoogleConsentModePayload = GoogleConsentModeState & {
  ads_data_redaction: boolean;
  url_passthrough: boolean;
  wait_for_update?: number;
};

export type GoogleConsentModeCommand = "default" | "update";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const defaultGoogleConsentModeOptions: Required<Omit<GoogleConsentModeOptions, "waitForUpdate">> & {
  waitForUpdate: number;
} = {
  adsDataRedaction: true,
  urlPassthrough: false,
  waitForUpdate: 500
};

export function mapNovaConsentToGoogleConsentMode(consent: NovaStoredConsent | NovaConsentCategories): GoogleConsentModeState {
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

export function createGoogleConsentModePayload(
  consent: NovaStoredConsent | NovaConsentCategories,
  command: GoogleConsentModeCommand = "update",
  options: GoogleConsentModeOptions = {}
): GoogleConsentModePayload {
  const resolvedOptions = {
    ...defaultGoogleConsentModeOptions,
    ...options
  };
  const payload: GoogleConsentModePayload = {
    ...mapNovaConsentToGoogleConsentMode(consent),
    ads_data_redaction: resolvedOptions.adsDataRedaction,
    url_passthrough: resolvedOptions.urlPassthrough
  };

  if (command === "default") {
    payload.wait_for_update = resolvedOptions.waitForUpdate;
  }

  return payload;
}

export function createGoogleConsentModeDefault(countryCode?: string | null, options: GoogleConsentModeDefaultOptions = {}): GoogleConsentModePayload {
  const {
    regionPolicy = getDefaultNovaConsentRegionPolicy("nova"),
    ...consentModeOptions
  } = options;

  return createGoogleConsentModePayload(createNovaConsentForRegion(countryCode, { regionPolicy }), "default", consentModeOptions);
}

export function createGoogleConsentModeDefaultScript(countryCode?: string | null, options?: GoogleConsentModeDefaultOptions) {
  const payload = JSON.stringify(createGoogleConsentModeDefault(countryCode, options));

  return [
    "window.dataLayer = window.dataLayer || [];",
    "window.gtag = window.gtag || function(){ window.dataLayer.push(Array.prototype.slice.call(arguments)); };",
    `window.gtag("consent", "default", ${payload});`
  ].join("\n");
}

export function applyGoogleConsentMode(
  consent: NovaStoredConsent | NovaConsentCategories,
  command: GoogleConsentModeCommand = "update",
  options?: GoogleConsentModeOptions
) {
  if (typeof window === "undefined") {
    return createGoogleConsentModePayload(consent, command, options);
  }

  const gtag = ensureGtag();
  const payload = createGoogleConsentModePayload(consent, command, options);
  gtag("consent", command, payload);
  return payload;
}

export type GoogleConsentModeBridgeProps = {
  enabled?: boolean;
  updateOnReady?: boolean;
  options?: GoogleConsentModeOptions;
};

export function GoogleConsentModeBridge({ enabled = true, updateOnReady = true, options }: GoogleConsentModeBridgeProps) {
  useEffect(() => {
    if (!enabled) return;

    function updateFromReady() {
      const consent = window.NovaConsent;
      if (!consent || consent.basis === "default_deny" || !updateOnReady) return;
      applyGoogleConsentMode(consent, "update", options);
    }

    function updateFromChange(event: Event) {
      const consent = event instanceof CustomEvent ? event.detail as NovaStoredConsent : window.NovaConsent;
      if (!consent) return;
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
  window.gtag = window.gtag ?? ((...args: unknown[]) => {
    window.dataLayer?.push(args);
  });
  return window.gtag;
}
