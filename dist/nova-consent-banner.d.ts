import { type NovaConsentCategoryName } from "./consent";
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
export type NovaConsentBannerProps = {
    brandName?: string;
    countryCode?: string | null;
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
    classNames?: NovaConsentClassNames;
};
export declare function NovaConsentBanner({ brandName, countryCode, privacyCopy, bannerCopy, preferencesCopy, aboutCopy, policyLinks, cookieDeclarations, cookieDeclarationLastUpdated, storageKey, showPreferencesButton, preferencesButtonLabel, settingsButtonLabel, showDetailsLabel, title, acceptAllLabel, rejectAllLabel, saveLabel, classNames }: NovaConsentBannerProps): import("react").JSX.Element;
//# sourceMappingURL=nova-consent-banner.d.ts.map