export const NOVA_CONSENT_READY_EVENT = "NovaConsentReady";
export const NOVA_CONSENT_CHANGED_EVENT = "NovaConsentChanged";
export const NOVA_CONSENT_OPEN_PREFERENCES_EVENT = "NovaConsentOpenPreferences";
export const NOVA_CONSENT_STORAGE_KEY = "nova:consent:v1";
export const defaultNovaConsentCategories = {
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false
};
export function createNovaConsent(categories) {
    return {
        version: 1,
        categories: {
            ...categories,
            necessary: true
        },
        updatedAt: new Date().toISOString()
    };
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
        return createNovaConsent({
            necessary: true,
            analytics: Boolean(parsed.categories.analytics),
            marketing: Boolean(parsed.categories.marketing),
            preferences: Boolean(parsed.categories.preferences)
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
export function analyticsConsentGranted() {
    return Boolean(typeof window !== "undefined" && window.NovaConsent?.categories.analytics);
}
//# sourceMappingURL=consent.js.map