import { type ReactNode } from "react";
import { type NovaConsentOptionalCategoryName } from "./consent";
export type NovaConsentGateProps = {
    category: NovaConsentOptionalCategoryName;
    children: ReactNode;
    fallback?: ReactNode;
};
export type NovaConsentScriptProps = {
    category: NovaConsentOptionalCategoryName;
    src: string;
    id?: string;
    async?: boolean;
    defer?: boolean;
    attributes?: Record<string, string | number | boolean | undefined>;
    removeOnRevoke?: boolean;
    onLoad?: () => void;
    onError?: () => void;
};
export declare function useNovaConsentCategory(category: NovaConsentOptionalCategoryName): boolean;
export declare function NovaConsentGate({ category, children, fallback }: NovaConsentGateProps): import("react").JSX.Element;
export declare function NovaConsentScript({ category, src, id, async, defer, attributes, removeOnRevoke, onLoad, onError }: NovaConsentScriptProps): null;
//# sourceMappingURL=vendor-gate.d.ts.map