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
export declare const NOVA_CONSENT_READY_EVENT: "NovaConsentReady";
export declare const NOVA_CONSENT_CHANGED_EVENT: "NovaConsentChanged";
export declare const NOVA_CONSENT_OPEN_PREFERENCES_EVENT: "NovaConsentOpenPreferences";
export declare const NOVA_CONSENT_STORAGE_KEY = "nova:consent:v1";
export declare const defaultNovaConsentCategories: NovaConsentCategories;
export declare const grantedNovaConsentCategories: NovaConsentCategories;
export declare function normalizeNovaConsentCountryCode(countryCode?: string | null): string | undefined;
export declare function getDefaultNovaConsentRegionPolicy(cmpMode?: NovaConsentCmpMode): NovaConsentRegionPolicy;
export declare function isNovaConsentRegulatedCountryCode(countryCode: string, regionPolicy?: NovaConsentRegionPolicy): boolean;
export declare function resolveNovaConsentRegion(countryCode?: string | null, options?: NovaConsentRegionOptions): NovaConsentRegion;
export declare function resolveNovaGoogleSignalRegion(countryCode?: string | null, context?: NovaGoogleConsentContext): NovaGoogleSignalRegion;
export declare function createNovaConsent(categories: NovaConsentCategories, options?: {
    basis?: NovaConsentBasis;
    countryCode?: string | null;
    region?: NovaConsentRegion;
    regionPolicy?: NovaConsentRegionPolicy;
}): NovaStoredConsent;
export declare function createNovaConsentForRegion(countryCode?: string | null, options?: NovaConsentRegionOptions): NovaStoredConsent;
export declare function readStoredNovaConsent(storageKey?: string): NovaStoredConsent | null;
export declare function writeStoredNovaConsent(consent: NovaStoredConsent, storageKey?: string): void;
export declare function publishNovaConsent(consent: NovaStoredConsent, eventName: "NovaConsentReady" | "NovaConsentChanged"): void;
export declare function openNovaConsentPreferences(): void;
export declare function novaConsentCategoryGranted(category: NovaConsentCategoryName): boolean;
export declare function analyticsConsentGranted(): boolean;
export declare function marketingConsentGranted(): boolean;
export declare function preferencesConsentGranted(): boolean;
//# sourceMappingURL=consent.d.ts.map