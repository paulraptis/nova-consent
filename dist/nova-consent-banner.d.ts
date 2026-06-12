export type NovaConsentClassNames = Partial<Record<"preferencesButton" | "panel" | "layout" | "copy" | "toggleGrid" | "toggle" | "actions" | "primaryButton" | "secondaryButton", string>>;
export type NovaConsentBannerProps = {
    brandName?: string;
    privacyCopy?: string;
    storageKey?: string;
    showPreferencesButton?: boolean;
    preferencesButtonLabel?: string;
    title?: string;
    acceptAllLabel?: string;
    rejectAllLabel?: string;
    saveLabel?: string;
    classNames?: NovaConsentClassNames;
};
export declare function NovaConsentBanner({ brandName, privacyCopy, storageKey, showPreferencesButton, preferencesButtonLabel, title, acceptAllLabel, rejectAllLabel, saveLabel, classNames }: NovaConsentBannerProps): import("react").JSX.Element;
//# sourceMappingURL=nova-consent-banner.d.ts.map