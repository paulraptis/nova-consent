"use client";
import { useEffect } from "react";
export const NOVA_TCF_STATUS_EVENT = "NovaTcfStatus";
export const NOVA_TCF_STORAGE_KEY = "nova:tcf:v1";
export function createNovaTcfConsentStatus(cmpMode, tcData, success = false) {
    if (!success) {
        return {
            cmpMode,
            status: "error",
            tcStringPresent: false,
            updatedAt: new Date().toISOString()
        };
    }
    const eventStatus = tcData?.eventStatus;
    const ready = eventStatus === "tcloaded" || eventStatus === "useractioncomplete";
    return {
        cmpMode,
        status: ready ? "ready" : "loading",
        cmpStatus: tcData?.cmpStatus,
        eventStatus,
        gdprApplies: tcData?.gdprApplies,
        tcStringPresent: Boolean(tcData?.tcString),
        updatedAt: new Date().toISOString()
    };
}
export function createNovaTcfUnavailableStatus(cmpMode) {
    return {
        cmpMode,
        status: "unavailable",
        tcStringPresent: false,
        updatedAt: new Date().toISOString()
    };
}
export function publishNovaTcfConsentStatus(status, options = {}) {
    if (typeof window === "undefined")
        return status;
    window.NovaTcfConsent = status;
    window.dispatchEvent(new CustomEvent(NOVA_TCF_STATUS_EVENT, { detail: status }));
    if (options.persist !== false) {
        try {
            window.localStorage.setItem(options.storageKey ?? NOVA_TCF_STORAGE_KEY, JSON.stringify(status));
        }
        catch {
            // TCF status still applies for the current page view when storage is unavailable.
        }
    }
    return status;
}
export function queryNovaTcfConsentStatus(cmpMode, waitForApiMs = 1500) {
    if (typeof window === "undefined") {
        return Promise.resolve(createNovaTcfUnavailableStatus(cmpMode));
    }
    return new Promise((resolve) => {
        let settled = false;
        let listenerId;
        let lastStatus;
        function finish(status) {
            if (settled)
                return;
            settled = true;
            if (typeof listenerId === "number") {
                try {
                    window.__tcfapi?.("removeEventListener", 2, () => undefined, listenerId);
                }
                catch {
                    // Some CMP stubs do not implement removeEventListener before the full CMP loads.
                }
            }
            resolve(status);
        }
        function attach(api) {
            api("addEventListener", 2, (tcData, success) => {
                listenerId = tcData?.listenerId;
                const status = createNovaTcfConsentStatus(cmpMode, tcData, success);
                lastStatus = status;
                if (status.status !== "loading")
                    finish(status);
            });
        }
        if (window.__tcfapi) {
            attach(window.__tcfapi);
        }
        else {
            const startedAt = Date.now();
            const pollId = window.setInterval(() => {
                if (window.__tcfapi) {
                    window.clearInterval(pollId);
                    attach(window.__tcfapi);
                }
                else if (Date.now() - startedAt >= waitForApiMs) {
                    window.clearInterval(pollId);
                    finish(createNovaTcfUnavailableStatus(cmpMode));
                }
            }, 50);
        }
        window.setTimeout(() => finish(lastStatus ?? createNovaTcfUnavailableStatus(cmpMode)), waitForApiMs);
    });
}
export function NovaTcfBridge({ cmpMode, enabled = true, persist = true, storageKey = NOVA_TCF_STORAGE_KEY, waitForApiMs = 1500 }) {
    useEffect(() => {
        if (!enabled)
            return;
        let active = true;
        let listenerId;
        let pollId;
        let timeoutId;
        function publish(status) {
            if (!active)
                return;
            publishNovaTcfConsentStatus(status, { persist, storageKey });
        }
        function attach(api) {
            api("addEventListener", 2, (tcData, success) => {
                listenerId = tcData?.listenerId;
                publish(createNovaTcfConsentStatus(cmpMode, tcData, success));
            });
        }
        if (window.__tcfapi) {
            attach(window.__tcfapi);
        }
        else {
            const startedAt = Date.now();
            pollId = window.setInterval(() => {
                if (window.__tcfapi) {
                    if (pollId)
                        window.clearInterval(pollId);
                    attach(window.__tcfapi);
                }
                else if (Date.now() - startedAt >= waitForApiMs) {
                    if (pollId)
                        window.clearInterval(pollId);
                    publish(createNovaTcfUnavailableStatus(cmpMode));
                }
            }, 50);
        }
        timeoutId = window.setTimeout(() => {
            if (!window.__tcfapi)
                publish(createNovaTcfUnavailableStatus(cmpMode));
        }, waitForApiMs);
        return () => {
            active = false;
            if (pollId)
                window.clearInterval(pollId);
            if (timeoutId)
                window.clearTimeout(timeoutId);
            if (typeof listenerId === "number") {
                try {
                    window.__tcfapi?.("removeEventListener", 2, () => undefined, listenerId);
                }
                catch {
                    // Best-effort listener cleanup for CMP implementations with partial TCF stubs.
                }
            }
        };
    }, [cmpMode, enabled, persist, storageKey, waitForApiMs]);
    return null;
}
//# sourceMappingURL=tcf-bridge.js.map