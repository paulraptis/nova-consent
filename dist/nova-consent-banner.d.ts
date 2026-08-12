import { type NovaConsentCategories, type NovaConsentCategoryName, type NovaConsentCmpMode, type NovaConsentRegionPolicy } from "./consent";
export type NovaConsentClassNames = Partial<Record<"preferencesButton" | "bannerPanel" | "bannerLayout" | "bannerCopy" | "bannerTitle" | "bannerActions" | "detailsButton" | "primaryButton" | "secondaryButton" | "modal" | "modalHeader" | "tabs" | "tab" | "tabPanel" | "categoryList" | "categoryRow" | "categoryText" | "categoryBadge" | "toggle" | "actions" | "declarationList" | "declarationItem" | "policyLinks" | "policyLink", string>>;
export type NovaConsentPolicyLink = {
    label: string;
    href: string;
};
export type NovaCookieDeclarationCategory = NovaConsentCategoryName | "unclassified";
export type NovaCookieDeclaration = {
    category: NovaCookieDeclarationCategory;
    name: string;
    vendor: string;
    purpose: string;
    duration: string;
    domain?: string;
    type?: string;
};
export type NovaConsentLocale = "en" | "pl";
export type NovaConsentBannerProps = {
    brandName?: string;
    cmpMode?: NovaConsentCmpMode;
    countryCode?: string | null;
    regionPolicy?: NovaConsentRegionPolicy;
    nonRegulatedCategories?: Partial<NovaConsentCategories>;
    privacyCopy?: string;
    bannerCopy?: string;
    preferencesCopy?: string;
    aboutCopy?: string;
    policyLinks?: NovaConsentPolicyLink[];
    cookieDeclarations?: NovaCookieDeclaration[];
    cookieDeclarationLastUpdated?: string;
    storageKey?: string;
    showPreferencesButton?: boolean;
    preferencesButtonLabel?: string;
    settingsButtonLabel?: string;
    showDetailsLabel?: string;
    title?: string;
    acceptAllLabel?: string;
    rejectAllLabel?: string;
    saveLabel?: string;
    locale?: NovaConsentLocale;
    showCookieDeclarations?: boolean;
    suppressInitialBanner?: boolean;
    classNames?: NovaConsentClassNames;
};
export declare function NovaConsentBanner({ brandName, cmpMode, countryCode, regionPolicy, nonRegulatedCategories, privacyCopy, bannerCopy, preferencesCopy, aboutCopy, policyLinks, cookieDeclarations, cookieDeclarationLastUpdated, storageKey, showPreferencesButton, preferencesButtonLabel, settingsButtonLabel, showDetailsLabel, title, acceptAllLabel, rejectAllLabel, saveLabel, locale, showCookieDeclarations, suppressInitialBanner, classNames }: NovaConsentBannerProps): import("react").JSX.Element;
//# sourceMappingURL=nova-consent-banner.d.ts.map