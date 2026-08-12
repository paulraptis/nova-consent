export type NovaConsentCategories = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
};

export type NovaConsentCategoryName = keyof NovaConsentCategories;
export type NovaConsentOptionalCategoryName = Exclude<NovaConsentCategoryName, "necessary">;
export type NovaConsentRegionClassification = "regulated" | "non_regulated" | "unknown";
export type NovaConsentBasis = "user_choice" | "regional_default" | "default_deny";
export type NovaConsentCmpMode = "nova" | "google_publisher_tcf" | "external_certified_tcf";
export type NovaConsentRegionPolicy = "eea_only" | "eea_uk" | "eea_uk_ch";
export type NovaGoogleConsentContext = "advertiser_tags" | "publisher_ads";
export type NovaGoogleSignalRequirement = "required" | "not_expected" | "certified_tcf_required" | "unknown_strict";

export type NovaConsentRegion = {
  countryCode?: string;
  classification: NovaConsentRegionClassification;
};

export type NovaConsentRegionOptions = {
  regionPolicy?: NovaConsentRegionPolicy;
  nonRegulatedCategories?: Partial<NovaConsentCategories>;
};

export type NovaGoogleSignalRegion = {
  countryCode?: string;
  context: NovaGoogleConsentContext;
  requirement: NovaGoogleSignalRequirement;
};

export type NovaStoredConsent = {
  version: 1;
  categories: NovaConsentCategories;
  basis: NovaConsentBasis;
  region: NovaConsentRegion;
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

const eeaCountryCodes = new Set([
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
  "IS",
  "LI",
  "NO",
  "EU"
]);

const ukChCountryCodes = new Set(["GB", "UK", "CH"]);

export const defaultNovaConsentCategories: NovaConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
  preferences: false
};

export const grantedNovaConsentCategories: NovaConsentCategories = {
  necessary: true,
  analytics: true,
  marketing: true,
  preferences: true
};

export function normalizeNovaConsentCountryCode(countryCode?: string | null): string | undefined {
  const normalized = countryCode?.trim().toUpperCase();
  if (!normalized || normalized === "UNKNOWN" || normalized === "XX") return undefined;
  return normalized;
}

export function getDefaultNovaConsentRegionPolicy(cmpMode: NovaConsentCmpMode = "nova"): NovaConsentRegionPolicy {
  return cmpMode === "nova" ? "eea_only" : "eea_uk_ch";
}

export function isNovaConsentRegulatedCountryCode(countryCode: string, regionPolicy: NovaConsentRegionPolicy = "eea_uk_ch") {
  return eeaCountryCodes.has(countryCode)
    || ((regionPolicy === "eea_uk" || regionPolicy === "eea_uk_ch") && (countryCode === "GB" || countryCode === "UK"))
    || (regionPolicy === "eea_uk_ch" && ukChCountryCodes.has(countryCode));
}

export function resolveNovaConsentRegion(countryCode?: string | null, options: NovaConsentRegionOptions = {}): NovaConsentRegion {
  const normalized = normalizeNovaConsentCountryCode(countryCode);
  if (!normalized) {
    return {
      classification: "unknown"
    };
  }

  return {
    countryCode: normalized,
    classification: isNovaConsentRegulatedCountryCode(normalized, options.regionPolicy) ? "regulated" : "non_regulated"
  };
}

export function resolveNovaGoogleSignalRegion(
  countryCode?: string | null,
  context: NovaGoogleConsentContext = "advertiser_tags"
): NovaGoogleSignalRegion {
  const normalized = normalizeNovaConsentCountryCode(countryCode);

  if (!normalized) {
    return {
      context,
      requirement: "unknown_strict"
    };
  }

  if (context === "publisher_ads") {
    return {
      countryCode: normalized,
      context,
      requirement: isNovaConsentRegulatedCountryCode(normalized, "eea_uk_ch") ? "certified_tcf_required" : "not_expected"
    };
  }

  return {
    countryCode: normalized,
    context,
    requirement: eeaCountryCodes.has(normalized) ? "required" : "not_expected"
  };
}

export function createNovaConsent(
  categories: NovaConsentCategories,
  options: {
    basis?: NovaConsentBasis;
    countryCode?: string | null;
    region?: NovaConsentRegion;
    regionPolicy?: NovaConsentRegionPolicy;
  } = {}
): NovaStoredConsent {
  const region = options.region ?? resolveNovaConsentRegion(options.countryCode, {
    regionPolicy: options.regionPolicy
  });

  return {
    version: 1,
    categories: {
      ...categories,
      necessary: true
    },
    basis: options.basis ?? "user_choice",
    region,
    updatedAt: new Date().toISOString()
  };
}

export function createNovaConsentForRegion(countryCode?: string | null, options: NovaConsentRegionOptions = {}): NovaStoredConsent {
  const region = resolveNovaConsentRegion(countryCode, options);
  if (region.classification === "non_regulated") {
    return createNovaConsent({
      ...grantedNovaConsentCategories,
      ...options.nonRegulatedCategories,
      necessary: true
    }, {
      basis: "regional_default",
      region
    });
  }

  return createNovaConsent(defaultNovaConsentCategories, {
    basis: "default_deny",
    region
  });
}

export function readStoredNovaConsent(storageKey = NOVA_CONSENT_STORAGE_KEY): NovaStoredConsent | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NovaStoredConsent> & {
      region?: Partial<NovaConsentRegion>;
    };
    if (parsed.version !== 1 || !parsed.categories) return null;
    const basis = parsed.basis ?? "user_choice";
    const classification = parsed.region?.classification;
    const countryCode = parsed.region?.countryCode;

    return createNovaConsent({
      necessary: true,
      analytics: Boolean(parsed.categories.analytics),
      marketing: Boolean(parsed.categories.marketing),
      preferences: Boolean(parsed.categories.preferences)
    }, {
      basis,
      region: classification === "regulated" || classification === "non_regulated" || classification === "unknown"
        ? {
            countryCode: normalizeNovaConsentCountryCode(countryCode),
            classification
          }
        : resolveNovaConsentRegion(countryCode)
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

export function novaConsentCategoryGranted(category: NovaConsentCategoryName) {
  if (category === "necessary") return true;
  return Boolean(typeof window !== "undefined" && window.NovaConsent?.categories[category]);
}

export function analyticsConsentGranted() {
  return novaConsentCategoryGranted("analytics");
}

export function marketingConsentGranted() {
  return novaConsentCategoryGranted("marketing");
}

export function preferencesConsentGranted() {
  return novaConsentCategoryGranted("preferences");
}
