"use client";
import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { novaConsentCategoryGranted, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";
export function useNovaConsentCategory(category) {
    const [granted, setGranted] = useState(false);
    useEffect(() => {
        function syncConsent() {
            setGranted(novaConsentCategoryGranted(category));
        }
        window.addEventListener(NOVA_CONSENT_READY_EVENT, syncConsent);
        window.addEventListener(NOVA_CONSENT_CHANGED_EVENT, syncConsent);
        syncConsent();
        return () => {
            window.removeEventListener(NOVA_CONSENT_READY_EVENT, syncConsent);
            window.removeEventListener(NOVA_CONSENT_CHANGED_EVENT, syncConsent);
        };
    }, [category]);
    return granted;
}
export function NovaConsentGate({ category, children, fallback = null }) {
    return useNovaConsentCategory(category) ? _jsx(_Fragment, { children: children }) : _jsx(_Fragment, { children: fallback });
}
export function NovaConsentScript({ category, src, id, async = true, defer, attributes = {}, removeOnRevoke = false, onLoad, onError }) {
    const granted = useNovaConsentCategory(category);
    useEffect(() => {
        if (!granted) {
            if (removeOnRevoke)
                removeScript(src, id);
            return;
        }
        const existing = findScript(src, id);
        if (existing)
            return;
        const script = document.createElement("script");
        script.src = src;
        script.async = async;
        if (typeof defer === "boolean")
            script.defer = defer;
        if (id)
            script.id = id;
        script.dataset.novaConsentCategory = category;
        for (const [key, value] of Object.entries(attributes)) {
            if (typeof value === "undefined")
                continue;
            script.setAttribute(key, String(value));
        }
        if (onLoad)
            script.addEventListener("load", onLoad);
        if (onError)
            script.addEventListener("error", onError);
        document.head.appendChild(script);
        return () => {
            if (onLoad)
                script.removeEventListener("load", onLoad);
            if (onError)
                script.removeEventListener("error", onError);
            if (removeOnRevoke)
                script.remove();
        };
    }, [async, attributes, category, defer, granted, id, onError, onLoad, removeOnRevoke, src]);
    return null;
}
function findScript(src, id) {
    if (id) {
        const byId = document.getElementById(id);
        if (byId instanceof HTMLScriptElement)
            return byId;
    }
    return Array.from(document.querySelectorAll("script")).find((script) => script.src === src);
}
function removeScript(src, id) {
    findScript(src, id)?.remove();
}
//# sourceMappingURL=vendor-gate.js.map