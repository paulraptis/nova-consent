import { type NovaConsentCategories, type NovaConsentRegionPolicy, type NovaStoredConsent } from "./consent";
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
export declare function mapNovaConsentToGoogleConsentMode(consent: NovaStoredConsent | NovaConsentCategories): GoogleConsentModeState;
export declare function createGoogleConsentModePayload(consent: NovaStoredConsent | NovaConsentCategories, command?: GoogleConsentModeCommand, options?: GoogleConsentModeOptions): GoogleConsentModePayload;
export declare function createGoogleConsentModeDefault(countryCode?: string | null, options?: GoogleConsentModeDefaultOptions): GoogleConsentModePayload;
export declare function createGoogleConsentModeDefaultScript(countryCode?: string | null, options?: GoogleConsentModeDefaultOptions): string;
export declare function applyGoogleConsentMode(consent: NovaStoredConsent | NovaConsentCategories, command?: GoogleConsentModeCommand, options?: GoogleConsentModeOptions): GoogleConsentModePayload;
export type GoogleConsentModeBridgeProps = {
    enabled?: boolean;
    updateOnReady?: boolean;
    options?: GoogleConsentModeOptions;
};
export declare function GoogleConsentModeBridge({ enabled, updateOnReady, options }: GoogleConsentModeBridgeProps): null;
//# sourceMappingURL=google-consent-mode.d.ts.map