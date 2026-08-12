import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createNovaConsent, defaultNovaConsentCategories, grantedNovaConsentCategories, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";
import { PostHogConsentBridge } from "./posthog-consent-bridge";

const posthogMock = vi.hoisted(() => ({
  init: vi.fn(),
  opt_in_capturing: vi.fn(),
  opt_out_capturing: vi.fn(),
  capture: vi.fn(),
  startSessionRecording: vi.fn(),
  stopSessionRecording: vi.fn()
}));

vi.mock("posthog-js", () => ({
  default: posthogMock
}));

let container: HTMLDivElement;
let root: Root | null;

beforeEach(() => {
  window.NovaConsent = undefined;
  posthogMock.init.mockClear();
  posthogMock.opt_in_capturing.mockClear();
  posthogMock.opt_out_capturing.mockClear();
  posthogMock.capture.mockClear();
  posthogMock.startSessionRecording.mockClear();
  posthogMock.stopSessionRecording.mockClear();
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

describe("PostHogConsentBridge", () => {
  it("does not initialize PostHog before analytics consent and initializes after consent is granted", async () => {
    await act(async () => {
      root!.render(<PostHogConsentBridge token="ph_test" />);
    });

    act(() => {
      window.NovaConsent = createNovaConsent(defaultNovaConsentCategories, {
        basis: "default_deny",
        countryCode: "PL"
      });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_READY_EVENT, { detail: window.NovaConsent }));
    });
    await flushMicrotasks();

    expect(posthogMock.init).not.toHaveBeenCalled();

    act(() => {
      window.NovaConsent = createNovaConsent(grantedNovaConsentCategories, {
        basis: "user_choice",
        countryCode: "PL"
      });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_CHANGED_EVENT, { detail: window.NovaConsent }));
    });
    await flushMicrotasks();

    expect(posthogMock.init).toHaveBeenCalledWith("ph_test", expect.objectContaining({
      opt_out_capturing_by_default: true,
      disable_session_recording: true
    }));
    expect(posthogMock.opt_in_capturing).toHaveBeenCalledTimes(1);
    expect(posthogMock.capture).toHaveBeenCalledWith("$pageview");
  });

  it("starts privacy-configured replay only after consent", async () => {
    window.NovaConsent = createNovaConsent({
      necessary: true,
      analytics: true,
      marketing: false,
      preferences: false
    }, { basis: "regional_default", countryCode: "US" });

    await act(async () => {
      root!.render(<PostHogConsentBridge
        token="ph_test"
        options={{ autocapture: true, captureExceptions: true, capturePerformance: true, sessionReplay: true }}
      />);
    });
    await flushMicrotasks();

    expect(posthogMock.init).toHaveBeenCalledWith("ph_test", expect.objectContaining({
      autocapture: true,
      capture_exceptions: true,
      capture_performance: true,
      disable_session_recording: false,
      enable_recording_console_log: false,
      mask_all_text: true,
      mask_all_element_attributes: true
    }));
    expect(posthogMock.startSessionRecording).toHaveBeenCalledTimes(1);
  });

  it("stops replay when analytics consent is withdrawn", async () => {
    window.NovaConsent = createNovaConsent(grantedNovaConsentCategories, { basis: "user_choice", countryCode: "PL" });
    await act(async () => {
      root!.render(<PostHogConsentBridge token="ph_test" options={{ sessionReplay: true }} />);
    });
    await flushMicrotasks();

    act(() => {
      window.NovaConsent = createNovaConsent(defaultNovaConsentCategories, { basis: "user_choice", countryCode: "PL" });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_CHANGED_EVENT, { detail: window.NovaConsent }));
    });
    await flushMicrotasks();

    expect(posthogMock.stopSessionRecording).toHaveBeenCalledTimes(1);
    expect(posthogMock.opt_out_capturing).toHaveBeenCalledTimes(1);
  });

  it("does not initialize analytics when Global Privacy Control is enabled", async () => {
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    window.NovaConsent = createNovaConsent(grantedNovaConsentCategories, { basis: "regional_default", countryCode: "US" });

    await act(async () => {
      root!.render(<PostHogConsentBridge token="ph_test" options={{ sessionReplay: true }} />);
    });
    await flushMicrotasks();

    expect(posthogMock.init).not.toHaveBeenCalled();
    delete (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  });
});

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
  });
}
