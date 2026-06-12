export type NovaConsentClassNames = Partial<Record<"preferencesButton" | "panel" | "layout" | "copy" | "policyLinks" | "policyLink" | "toggleGrid" | "toggle" | "actions" | "primaryButton" | "secondaryButton", string>>;
export type NovaConsentPolicyLink = {
    label: string;
    href: string;
};
export type NovaConsentBannerProps = {
    brandName?: string;
    privacyCopy?: string;
    bannerCopy?: string;
    preferencesCopy?: string;
    policyLinks?: NovaConsentPolicyLink[];
    storageKey?: string;
    showPreferencesButton?: boolean;
    preferencesButtonLabel?: string;
    settingsButtonLabel?: string;
    showRejectAllOnBanner?: boolean;
    title?: string;
    acceptAllLabel?: string;
    rejectAllLabel?: string;
    saveLabel?: string;
    classNames?: NovaConsentClassNames;
};
export declare function NovaConsentBanner({ brandName, privacyCopy, bannerCopy, preferencesCopy, policyLinks, storageKey, showPreferencesButton, preferencesButtonLabel, settingsButtonLabel, showRejectAllOnBanner, title, acceptAllLabel, rejectAllLabel, saveLabel, classNames }: NovaConsentBannerProps): import("react").JSX.Element;
//# sourceMappingURL=nova-consent-banner.d.ts.map