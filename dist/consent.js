export const NOVA_CONSENT_READY_EVENT = "NovaConsentReady";
export const NOVA_CONSENT_CHANGED_EVENT = "NovaConsentChanged";
export const NOVA_CONSENT_OPEN_PREFERENCES_EVENT = "NovaConsentOpenPreferences";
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
export const defaultNovaConsentCategories = {
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false
};
export const grantedNovaConsentCategories = {
    necessary: true,
    analytics: true,
    marketing: true,
    preferences: true
};
export function normalizeNovaConsentCountryCode(countryCode) {
    const normalized = countryCode?.trim().toUpperCase();
    if (!normalized || normalized === "UNKNOWN" || normalized === "XX")
        return undefined;
    return normalized;
}
export function getDefaultNovaConsentRegionPolicy(cmpMode = "nova") {
    return cmpMode === "nova" ? "eea_only" : "eea_uk_ch";
}
export function isNovaConsentRegulatedCountryCode(countryCode, regionPolicy = "eea_uk_ch") {
    return eeaCountryCodes.has(countryCode)
        || ((regionPolicy === "eea_uk" || regionPolicy === "eea_uk_ch") && (countryCode === "GB" || countryCode === "UK"))
        || (regionPolicy === "eea_uk_ch" && ukChCountryCodes.has(countryCode));
}
export function resolveNovaConsentRegion(countryCode, options = {}) {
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
export function resolveNovaGoogleSignalRegion(countryCode, context = "advertiser_tags") {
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
export function createNovaConsent(categories, options = {}) {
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
export function createNovaConsentForRegion(countryCode, options = {}) {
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
export function readStoredNovaConsent(storageKey = NOVA_CONSENT_STORAGE_KEY) {
    if (typeof window === "undefined")
        return null;
    try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (parsed.version !== 1 || !parsed.categories)
            return null;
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
    }
    catch {
        return null;
    }
}
export function writeStoredNovaConsent(consent, storageKey = NOVA_CONSENT_STORAGE_KEY) {
    if (typeof window === "undefined")
        return;
    window.localStorage.setItem(storageKey, JSON.stringify(consent));
}
export function publishNovaConsent(consent, eventName) {
    if (typeof window === "undefined")
        return;
    window.NovaConsent = consent;
    window.dispatchEvent(new CustomEvent(eventName, { detail: consent }));
}
export function openNovaConsentPreferences() {
    if (typeof window === "undefined")
        return;
    window.dispatchEvent(new CustomEvent(NOVA_CONSENT_OPEN_PREFERENCES_EVENT));
}
export function novaConsentCategoryGranted(category) {
    if (category === "necessary")
        return true;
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
//# sourceMappingURL=consent.js.map