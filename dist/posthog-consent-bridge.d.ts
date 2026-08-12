export type PostHogConsentBridgeProps = {
    token?: string;
    host?: string;
    capturePageview?: boolean;
    options?: NovaPostHogConsentOptions;
};
export type NovaPostHogConsentOptions = {
    autocapture?: boolean;
    capturePageleave?: boolean;
    captureExceptions?: boolean;
    capturePerformance?: boolean;
    sessionReplay?: boolean;
    maskAllText?: boolean;
    maskAllElementAttributes?: boolean;
    maskAllInputs?: boolean;
    maskTextSelector?: string;
    blockSelector?: string;
    beforeSend?: (event: Record<string, unknown> | null) => Record<string, unknown> | null;
};
export declare function PostHogConsentBridge({ token, host, capturePageview, options }: PostHogConsentBridgeProps): null;
//# sourceMappingURL=posthog-consent-bridge.d.ts.map