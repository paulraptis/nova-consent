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
export declare const NOVA_CONSENT_READY_EVENT: "NovaConsentReady";
export declare const NOVA_CONSENT_CHANGED_EVENT: "NovaConsentChanged";
export declare const NOVA_CONSENT_OPEN_PREFERENCES_EVENT: "NovaConsentOpenPreferences";
export declare const NOVA_CONSENT_STORAGE_KEY = "nova:consent:v1";
export declare const defaultNovaConsentCategories: NovaConsentCategories;
export declare function createNovaConsent(categories: NovaConsentCategories): NovaStoredConsent;
export declare function readStoredNovaConsent(storageKey?: string): NovaStoredConsent | null;
export declare function writeStoredNovaConsent(consent: NovaStoredConsent, storageKey?: string): void;
export declare function publishNovaConsent(consent: NovaStoredConsent, eventName: "NovaConsentReady" | "NovaConsentChanged"): void;
export declare function openNovaConsentPreferences(): void;
export declare function analyticsConsentGranted(): boolean;
//# sourceMappingURL=consent.d.ts.map