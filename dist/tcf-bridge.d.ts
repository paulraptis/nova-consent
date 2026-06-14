import type { NovaConsentCmpMode } from "./consent";
export declare const NOVA_TCF_STATUS_EVENT: "NovaTcfStatus";
export declare const NOVA_TCF_STORAGE_KEY: "nova:tcf:v1";
export type NovaTcfCmpMode = Extract<NovaConsentCmpMode, "google_publisher_tcf" | "external_certified_tcf">;
export type NovaTcfRuntimeStatus = "unavailable" | "loading" | "ready" | "error";
export type NovaTcfApiData = {
    cmpStatus?: string;
    eventStatus?: string;
    gdprApplies?: boolean;
    tcString?: string;
    listenerId?: number;
};
export type NovaTcfApiCallback = (tcData: NovaTcfApiData | undefined, success: boolean) => void;
export type NovaTcfApi = (command: string, version: 2, callback: NovaTcfApiCallback, parameter?: number | string) => void;
export type NovaTcfConsentStatus = {
    cmpMode: NovaTcfCmpMode;
    status: NovaTcfRuntimeStatus;
    cmpStatus?: string;
    eventStatus?: string;
    gdprApplies?: boolean;
    tcStringPresent: boolean;
    updatedAt: string;
};
export type NovaTcfBridgeProps = {
    cmpMode: NovaTcfCmpMode;
    enabled?: boolean;
    persist?: boolean;
    storageKey?: string;
    waitForApiMs?: number;
};
declare global {
    interface Window {
        __tcfapi?: NovaTcfApi;
        NovaTcfConsent?: NovaTcfConsentStatus;
    }
}
export declare function createNovaTcfConsentStatus(cmpMode: NovaTcfCmpMode, tcData?: NovaTcfApiData, success?: boolean): NovaTcfConsentStatus;
export declare function createNovaTcfUnavailableStatus(cmpMode: NovaTcfCmpMode): NovaTcfConsentStatus;
export declare function publishNovaTcfConsentStatus(status: NovaTcfConsentStatus, options?: {
    persist?: boolean;
    storageKey?: string;
}): NovaTcfConsentStatus;
export declare function queryNovaTcfConsentStatus(cmpMode: NovaTcfCmpMode, waitForApiMs?: number): Promise<NovaTcfConsentStatus>;
export declare function NovaTcfBridge({ cmpMode, enabled, persist, storageKey, waitForApiMs }: NovaTcfBridgeProps): null;
//# sourceMappingURL=tcf-bridge.d.ts.map