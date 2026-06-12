import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_OPEN_PREFERENCES_EVENT, NOVA_CONSENT_READY_EVENT, NOVA_CONSENT_STORAGE_KEY } from "./consent";
import { NovaConsentBanner } from "./nova-consent-banner";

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
  window.NovaConsent = undefined;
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

describe("NovaConsentBanner", () => {
  it("shows the settings-first banner with non-essential categories denied and emits ready", async () => {
    const ready = vi.fn();
    window.addEventListener(NOVA_CONSENT_READY_EVENT, ready);

    await act(async () => {
      root!.render(<NovaConsentBanner brandName="Example" />);
    });
    await flushMicrotasks();

    expect(window.NovaConsent?.categories).toEqual({
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false
    });
    expect(ready).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("Accept All Cookies");
    expect(container.textContent).toContain("Cookie Settings");
    expect(container.textContent).toContain("Cookie policy");
    expect(container.textContent).not.toContain("Reject All");
  });

  it("opens settings without storing consent", async () => {
    await renderBanner();
    clickButton("Cookie Settings");

    expect(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY)).toBeNull();
    expect(container.textContent).toContain("Privacy Preference Centre");
    expect(container.textContent).toContain("Reject All");
    expect(container.textContent).toContain("Confirm My Choices");
  });

  it("stores reject-all preferences from settings and emits changed", async () => {
    const changed = vi.fn();
    window.addEventListener(NOVA_CONSENT_CHANGED_EVENT, changed);

    await renderBanner();
    clickButton("Cookie Settings");
    clickButton("Reject All");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.categories.analytics).toBe(false);
    expect(stored.categories.marketing).toBe(false);
    expect(stored.categories.preferences).toBe(false);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("Cookie preferences");
  });

  it("stores accept-all preferences", async () => {
    await renderBanner();
    clickButton("Accept All Cookies");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.categories).toEqual({
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true
    });
    expect(window.NovaConsent?.categories.analytics).toBe(true);
  });

  it("reopens preferences from the global event and saves partial choices", async () => {
    await renderBanner();
    clickButton("Accept All Cookies");

    act(() => {
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_OPEN_PREFERENCES_EVENT));
    });

    expect(container.textContent).toContain("Privacy Preference Centre");

    const analytics = checkbox("Analytics");
    act(() => {
      analytics.click();
    });
    const marketing = checkbox("Marketing");
    act(() => {
      marketing.click();
    });
    const preferences = checkbox("Preferences");
    act(() => {
      preferences.click();
    });
    clickButton("Confirm My Choices");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.categories.analytics).toBe(false);
    expect(stored.categories.marketing).toBe(false);
    expect(stored.categories.preferences).toBe(false);
  });

  it("stores partial choices from settings", async () => {
    await renderBanner();
    clickButton("Cookie Settings");

    const analytics = checkbox("Analytics");
    act(() => {
      analytics.click();
    });
    clickButton("Confirm My Choices");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.categories.analytics).toBe(true);
    expect(stored.categories.marketing).toBe(false);
    expect(stored.categories.preferences).toBe(false);
  });
});

async function renderBanner() {
  await act(async () => {
    root!.render(<NovaConsentBanner brandName="Example" />);
  });
  await flushMicrotasks();
}

function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((candidate) => candidate.textContent === label);
  if (!button) throw new Error(`Button not found: ${label}`);
  act(() => button.click());
}

function checkbox(label: string) {
  const control = Array.from(container.querySelectorAll("label")).find((candidate) => candidate.textContent?.includes(label))?.querySelector("input");
  if (!control) throw new Error(`Checkbox not found: ${label}`);
  return control;
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
  });
}
