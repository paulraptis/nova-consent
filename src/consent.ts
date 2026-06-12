export type NovaConsentCategories = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
};

export type NovaStoredConsent = {
  version: 1;
  categories: NovaConsentCategories;
  updatedAt: string;
};

export type NovaConsentEventName = "NovaConsentReady" | "NovaConsentChanged" | "NovaConsentOpenPreferences";

declare global {
  interface Window {
    NovaConsent?: NovaStoredConsent;
  }
}

export const NOVA_CONSENT_READY_EVENT = "NovaConsentReady" as const;
export const NOVA_CONSENT_CHANGED_EVENT = "NovaConsentChanged" as const;
export const NOVA_CONSENT_OPEN_PREFERENCES_EVENT = "NovaConsentOpenPreferences" as const;
export const NOVA_CONSENT_STORAGE_KEY = "nova:consent:v1";

export const defaultNovaConsentCategories: NovaConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
  preferences: false
};

export function createNovaConsent(categories: NovaConsentCategories): NovaStoredConsent {
  return {
    version: 1,
    categories: {
      ...categories,
      necessary: true
    },
    updatedAt: new Date().toISOString()
  };
}

export function readStoredNovaConsent(storageKey = NOVA_CONSENT_STORAGE_KEY): NovaStoredConsent | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NovaStoredConsent>;
    if (parsed.version !== 1 || !parsed.categories) return null;

    return createNovaConsent({
      necessary: true,
      analytics: Boolean(parsed.categories.analytics),
      marketing: Boolean(parsed.categories.marketing),
      preferences: Boolean(parsed.categories.preferences)
    });
  } catch {
    return null;
  }
}

export function writeStoredNovaConsent(consent: NovaStoredConsent, storageKey = NOVA_CONSENT_STORAGE_KEY) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey, JSON.stringify(consent));
}

export function publishNovaConsent(consent: NovaStoredConsent, eventName: "NovaConsentReady" | "NovaConsentChanged") {
  if (typeof window === "undefined") return;
  window.NovaConsent = consent;
  window.dispatchEvent(new CustomEvent<NovaStoredConsent>(eventName, { detail: consent }));
}

export function openNovaConsentPreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(NOVA_CONSENT_OPEN_PREFERENCES_EVENT));
}

export function analyticsConsentGranted() {
  return Boolean(typeof window !== "undefined" && window.NovaConsent?.categories.analytics);
}
