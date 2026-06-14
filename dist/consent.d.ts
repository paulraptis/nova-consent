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
export type NovaConsentRegion = {
    countryCode?: string;
    classification: NovaConsentRegionClassification;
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
export declare const NOVA_CONSENT_READY_EVENT: "NovaConsentReady";
export declare const NOVA_CONSENT_CHANGED_EVENT: "NovaConsentChanged";
export declare const NOVA_CONSENT_OPEN_PREFERENCES_EVENT: "NovaConsentOpenPreferences";
export declare const NOVA_CONSENT_STORAGE_KEY = "nova:consent:v1";
export declare const defaultNovaConsentCategories: NovaConsentCategories;
export declare const grantedNovaConsentCategories: NovaConsentCategories;
export declare function normalizeNovaConsentCountryCode(countryCode?: string | null): string | undefined;
export declare function resolveNovaConsentRegion(countryCode?: string | null): NovaConsentRegion;
export declare function createNovaConsent(categories: NovaConsentCategories, options?: {
    basis?: NovaConsentBasis;
    countryCode?: string | null;
    region?: NovaConsentRegion;
}): NovaStoredConsent;
export declare function createNovaConsentForRegion(countryCode?: string | null): NovaStoredConsent;
export declare function readStoredNovaConsent(storageKey?: string): NovaStoredConsent | null;
export declare function writeStoredNovaConsent(consent: NovaStoredConsent, storageKey?: string): void;
export declare function publishNovaConsent(consent: NovaStoredConsent, eventName: "NovaConsentReady" | "NovaConsentChanged"): void;
export declare function openNovaConsentPreferences(): void;
export declare function novaConsentCategoryGranted(category: NovaConsentCategoryName): boolean;
export declare function analyticsConsentGranted(): boolean;
export declare function marketingConsentGranted(): boolean;
export declare function preferencesConsentGranted(): boolean;
//# sourceMappingURL=consent.d.ts.map