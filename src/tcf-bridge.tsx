"use client";

import { useEffect } from "react";
import type { NovaConsentCmpMode } from "./consent";

export const NOVA_TCF_STATUS_EVENT = "NovaTcfStatus" as const;
export const NOVA_TCF_STORAGE_KEY = "nova:tcf:v1" as const;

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

export function createNovaTcfConsentStatus(
  cmpMode: NovaTcfCmpMode,
  tcData?: NovaTcfApiData,
  success = false
): NovaTcfConsentStatus {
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

export function createNovaTcfUnavailableStatus(cmpMode: NovaTcfCmpMode): NovaTcfConsentStatus {
  return {
    cmpMode,
    status: "unavailable",
    tcStringPresent: false,
    updatedAt: new Date().toISOString()
  };
}

export function publishNovaTcfConsentStatus(
  status: NovaTcfConsentStatus,
  options: {
    persist?: boolean;
    storageKey?: string;
  } = {}
) {
  if (typeof window === "undefined") return status;

  window.NovaTcfConsent = status;
  window.dispatchEvent(new CustomEvent<NovaTcfConsentStatus>(NOVA_TCF_STATUS_EVENT, { detail: status }));

  if (options.persist !== false) {
    try {
      window.localStorage.setItem(options.storageKey ?? NOVA_TCF_STORAGE_KEY, JSON.stringify(status));
    } catch {
      // TCF status still applies for the current page view when storage is unavailable.
    }
  }

  return status;
}

export function queryNovaTcfConsentStatus(cmpMode: NovaTcfCmpMode, waitForApiMs = 1500) {
  if (typeof window === "undefined") {
    return Promise.resolve(createNovaTcfUnavailableStatus(cmpMode));
  }

  return new Promise<NovaTcfConsentStatus>((resolve) => {
    let settled = false;
    let listenerId: number | undefined;
    let lastStatus: NovaTcfConsentStatus | undefined;

    function finish(status: NovaTcfConsentStatus) {
      if (settled) return;
      settled = true;
      if (typeof listenerId === "number") {
        try {
          window.__tcfapi?.("removeEventListener", 2, () => undefined, listenerId);
        } catch {
          // Some CMP stubs do not implement removeEventListener before the full CMP loads.
        }
      }
      resolve(status);
    }

    function attach(api: NovaTcfApi) {
      api("addEventListener", 2, (tcData, success) => {
        listenerId = tcData?.listenerId;
        const status = createNovaTcfConsentStatus(cmpMode, tcData, success);
        lastStatus = status;
        if (status.status !== "loading") finish(status);
      });
    }

    if (window.__tcfapi) {
      attach(window.__tcfapi);
    } else {
      const startedAt = Date.now();
      const pollId = window.setInterval(() => {
        if (window.__tcfapi) {
          window.clearInterval(pollId);
          attach(window.__tcfapi);
        } else if (Date.now() - startedAt >= waitForApiMs) {
          window.clearInterval(pollId);
          finish(createNovaTcfUnavailableStatus(cmpMode));
        }
      }, 50);
    }

    window.setTimeout(() => finish(lastStatus ?? createNovaTcfUnavailableStatus(cmpMode)), waitForApiMs);
  });
}

export function NovaTcfBridge({
  cmpMode,
  enabled = true,
  persist = true,
  storageKey = NOVA_TCF_STORAGE_KEY,
  waitForApiMs = 1500
}: NovaTcfBridgeProps) {
  useEffect(() => {
    if (!enabled) return;

    let active = true;
    let listenerId: number | undefined;
    let pollId: number | undefined;
    let timeoutId: number | undefined;

    function publish(status: NovaTcfConsentStatus) {
      if (!active) return;
      publishNovaTcfConsentStatus(status, { persist, storageKey });
    }

    function attach(api: NovaTcfApi) {
      api("addEventListener", 2, (tcData, success) => {
        listenerId = tcData?.listenerId;
        publish(createNovaTcfConsentStatus(cmpMode, tcData, success));
      });
    }

    if (window.__tcfapi) {
      attach(window.__tcfapi);
    } else {
      const startedAt = Date.now();
      pollId = window.setInterval(() => {
        if (window.__tcfapi) {
          if (pollId) window.clearInterval(pollId);
          attach(window.__tcfapi);
        } else if (Date.now() - startedAt >= waitForApiMs) {
          if (pollId) window.clearInterval(pollId);
          publish(createNovaTcfUnavailableStatus(cmpMode));
        }
      }, 50);
    }

    timeoutId = window.setTimeout(() => {
      if (!window.__tcfapi) publish(createNovaTcfUnavailableStatus(cmpMode));
    }, waitForApiMs);

    return () => {
      active = false;
      if (pollId) window.clearInterval(pollId);
      if (timeoutId) window.clearTimeout(timeoutId);
      if (typeof listenerId === "number") {
        try {
          window.__tcfapi?.("removeEventListener", 2, () => undefined, listenerId);
        } catch {
          // Best-effort listener cleanup for CMP implementations with partial TCF stubs.
        }
      }
    };
  }, [cmpMode, enabled, persist, storageKey, waitForApiMs]);

  return null;
}
