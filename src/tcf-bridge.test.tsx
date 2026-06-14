import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createNovaTcfConsentStatus,
  NOVA_TCF_STATUS_EVENT,
  NOVA_TCF_STORAGE_KEY,
  NovaTcfBridge,
  queryNovaTcfConsentStatus,
  type NovaTcfApi
} from "./tcf-bridge";

let container: HTMLDivElement;
let root: Root | null;

beforeEach(() => {
  const storage = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      clear: () => storage.clear(),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
      setItem: (key: string, value: string) => storage.set(key, value)
    }
  });
  window.localStorage.clear();
  window.__tcfapi = undefined;
  window.NovaTcfConsent = undefined;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  const currentRoot = root;
  if (currentRoot) act(() => currentRoot.unmount());
  root = null;
  container?.remove();
  vi.restoreAllMocks();
});

describe("Nova TCF bridge", () => {
  it("maps loaded TCF data to high-level status without storing the TC string", () => {
    const status = createNovaTcfConsentStatus("google_publisher_tcf", {
      cmpStatus: "loaded",
      eventStatus: "tcloaded",
      gdprApplies: true,
      tcString: "encoded-tc-string"
    }, true);

    expect(status).toMatchObject({
      cmpMode: "google_publisher_tcf",
      status: "ready",
      cmpStatus: "loaded",
      eventStatus: "tcloaded",
      gdprApplies: true,
      tcStringPresent: true
    });
    expect(JSON.stringify(status)).not.toContain("encoded-tc-string");
  });

  it("queries an existing __tcfapi implementation", async () => {
    window.__tcfapi = vi.fn(((command, version, callback) => {
      expect(command).toBe("addEventListener");
      expect(version).toBe(2);
      callback({
        cmpStatus: "loaded",
        eventStatus: "useractioncomplete",
        gdprApplies: true,
        tcString: "tc",
        listenerId: 7
      }, true);
    }) satisfies NovaTcfApi);

    const status = await queryNovaTcfConsentStatus("google_publisher_tcf");

    expect(status.status).toBe("ready");
    expect(status.tcStringPresent).toBe(true);
  });

  it("publishes and persists high-level TCF status from the bridge", async () => {
    const listener = vi.fn();
    window.addEventListener(NOVA_TCF_STATUS_EVENT, listener);
    window.__tcfapi = vi.fn(((command, version, callback) => {
      if (command === "addEventListener") {
        callback({
          cmpStatus: "loaded",
          eventStatus: "tcloaded",
          gdprApplies: true,
          tcString: "tc",
          listenerId: 9
        }, true);
      }
    }) satisfies NovaTcfApi);

    await act(async () => {
      root!.render(<NovaTcfBridge cmpMode="google_publisher_tcf" />);
    });

    expect(window.NovaTcfConsent?.status).toBe("ready");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(NOVA_TCF_STORAGE_KEY)).toContain("\"tcStringPresent\":true");
    expect(window.localStorage.getItem(NOVA_TCF_STORAGE_KEY)).not.toContain("tc\"");
  });
});
