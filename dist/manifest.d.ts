import type { NovaConsentCategoryName, NovaConsentCmpMode, NovaConsentRegionPolicy } from "./consent";
import type { NovaConsentPolicyLink, NovaConsentLocale, NovaCookieDeclaration } from "./nova-consent-banner";
export type NovaGoogleProduct = "gtm" | "ga4" | "google_ads" | "adsense" | "ad_manager" | "admob" | "other_google";
export type NovaCertifiedCmpProvider = "google_privacy_messaging" | "external_certified_tcf";
export type NovaConsentQaStatus = "draft" | "blocked" | "ready_for_review" | "approved";
export type NovaConsentCopyApproval = {
    version: string;
    bannerTitle?: string;
    bannerCopy?: string;
    preferencesCopy?: string;
    aboutCopy?: string;
    approvedBy?: string;
    approvedAt?: string;
};
export type NovaConsentLegalApproval = {
    approver: string;
    approvedAt: string;
    customCmpPostureApproved: boolean;
    regionPolicyApproved: boolean;
    vendorDeclarationApproved: boolean;
    googlePublisherTcfApproved?: boolean;
    unclassifiedVendorsApproved?: boolean;
    notes?: string;
};
export type NovaAdTechProvider = {
    name: string;
    categories: NovaConsentCategoryName[];
    products?: NovaGoogleProduct[];
    privacyPolicyUrl?: string;
    googleAdTechProviderId?: string;
    purposes: string[];
};
export type NovaCertifiedCmpConfig = {
    provider: NovaCertifiedCmpProvider;
    cmpId?: string;
    tcfVersion?: string;
    configurationUrl?: string;
    notes?: string;
};
export type NovaCookiesManifest = {
    schemaVersion: 1;
    siteId: string;
    domain: string;
    cmpMode: NovaConsentCmpMode;
    regionPolicy: NovaConsentRegionPolicy;
    copy: NovaConsentCopyApproval;
    legalApproval?: NovaConsentLegalApproval;
    googleProducts: NovaGoogleProduct[];
    googleAdDataDisclosureUrl?: string;
    certifiedCmp?: NovaCertifiedCmpConfig;
    adTechProviders: NovaAdTechProvider[];
    cookieDeclarationLastUpdated: string;
    cookieDeclarations: NovaCookieDeclaration[];
    policyUrls: {
        cookie?: string;
        privacy?: string;
        terms?: string;
    };
    qa: {
        status: NovaConsentQaStatus;
        evidencePath?: string;
        completedBy?: string;
        completedAt?: string;
    };
    serverSideConsentLogging?: {
        enabled: boolean;
        pii: "none";
        endpointDescription?: string;
    };
};
export declare function manifestUsesGooglePublisherAds(manifest: Pick<NovaCookiesManifest, "googleProducts">): boolean;
export declare function manifestUsesGoogleAdProducts(manifest: Pick<NovaCookiesManifest, "googleProducts">): boolean;
export declare function createNovaPolicyLinksFromManifest(manifest: Pick<NovaCookiesManifest, "policyUrls">, locale?: NovaConsentLocale): NovaConsentPolicyLink[];
export declare function createNovaAdTechDisclosure(manifest: NovaCookiesManifest): {
    siteId: string;
    domain: string;
    cmpMode: NovaConsentCmpMode;
    googleProducts: NovaGoogleProduct[];
    googleAdDataDisclosureUrl: string | undefined;
    providers: {
        name: string;
        categories: (keyof import("./consent").NovaConsentCategories)[];
        products: NovaGoogleProduct[];
        purposes: string[];
        privacyPolicyUrl: string | undefined;
        googleAdTechProviderId: string | undefined;
    }[];
};
export declare function validateNovaCookiesManifest(manifest: NovaCookiesManifest): string[];
//# sourceMappingURL=manifest.d.ts.map