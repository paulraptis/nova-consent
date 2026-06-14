"use client";

export {
  analyticsConsentGranted,
  createNovaConsent,
  createNovaConsentForRegion,
  defaultNovaConsentCategories,
  grantedNovaConsentCategories,
  marketingConsentGranted,
  normalizeNovaConsentCountryCode,
  novaConsentCategoryGranted,
  NOVA_CONSENT_CHANGED_EVENT,
  NOVA_CONSENT_OPEN_PREFERENCES_EVENT,
  NOVA_CONSENT_READY_EVENT,
  NOVA_CONSENT_STORAGE_KEY,
  openNovaConsentPreferences,
  publishNovaConsent,
  readStoredNovaConsent,
  resolveNovaConsentRegion,
  preferencesConsentGranted,
  writeStoredNovaConsent,
  type NovaConsentBasis,
  type NovaConsentCategories,
  type NovaConsentCategoryName,
  type NovaConsentEventName,
  type NovaConsentOptionalCategoryName,
  type NovaConsentRegion,
  type NovaConsentRegionClassification,
  type NovaStoredConsent
} from "./consent";
export { ConsentAndAnalytics, type ConsentAndAnalyticsProps } from "./consent-and-analytics";
export {
  applyGoogleConsentMode,
  createGoogleConsentModeDefault,
  createGoogleConsentModeDefaultScript,
  createGoogleConsentModePayload,
  GoogleConsentModeBridge,
  mapNovaConsentToGoogleConsentMode,
  type GoogleConsentModeBridgeProps,
  type GoogleConsentModeCommand,
  type GoogleConsentModeOptions,
  type GoogleConsentModePayload,
  type GoogleConsentModeState,
  type GoogleConsentModeStorageState
} from "./google-consent-mode";
export {
  NovaConsentBanner,
  type NovaConsentBannerProps,
  type NovaConsentClassNames,
  type NovaConsentPolicyLink,
  type NovaCookieDeclaration,
  type NovaCookieDeclarationCategory
} from "./nova-consent-banner";
export { PostHogConsentBridge, type PostHogConsentBridgeProps } from "./posthog-consent-bridge";
export {
  NovaConsentGate,
  NovaConsentScript,
  useNovaConsentCategory,
  type NovaConsentGateProps,
  type NovaConsentScriptProps
} from "./vendor-gate";
