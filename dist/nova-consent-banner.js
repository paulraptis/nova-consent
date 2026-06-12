"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { createNovaConsent, defaultNovaConsentCategories, NOVA_CONSENT_OPEN_PREFERENCES_EVENT, NOVA_CONSENT_READY_EVENT, NOVA_CONSENT_STORAGE_KEY, publishNovaConsent, readStoredNovaConsent, writeStoredNovaConsent } from "./consent";
export function NovaConsentBanner({ brandName = "Nova", privacyCopy, storageKey = NOVA_CONSENT_STORAGE_KEY, showPreferencesButton = true, preferencesButtonLabel = "Cookie preferences", title = "Privacy preferences", acceptAllLabel = "Accept all", rejectAllLabel = "Reject all", saveLabel = "Save", classNames = {} }) {
    const [consent, setConsent] = useState(null);
    const [draft, setDraft] = useState(defaultNovaConsentCategories);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const stored = readStoredNovaConsent(storageKey);
        if (stored) {
            publishNovaConsent(stored, NOVA_CONSENT_READY_EVENT);
            queueMicrotask(() => {
                setConsent(stored);
                setDraft(stored.categories);
            });
        }
        else {
            const initial = createNovaConsent(defaultNovaConsentCategories);
            publishNovaConsent(initial, NOVA_CONSENT_READY_EVENT);
            queueMicrotask(() => setOpen(true));
        }
        function openPreferences() {
            const latest = readStoredNovaConsent(storageKey);
            setDraft(latest?.categories ?? defaultNovaConsentCategories);
            setOpen(true);
        }
        window.addEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
        return () => window.removeEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
    }, [storageKey]);
    function save(categories) {
        const next = createNovaConsent(categories);
        try {
            writeStoredNovaConsent(next, storageKey);
        }
        catch {
            // Consent still applies for the current page view if storage is unavailable.
        }
        setConsent(next);
        setDraft(next.categories);
        setOpen(false);
        publishNovaConsent(next, "NovaConsentChanged");
    }
    const hasStoredChoice = Boolean(consent);
    const copy = privacyCopy ?? `We use necessary cookies to operate ${brandName}. Analytics, marketing, and preference cookies stay off unless you allow them.`;
    return (_jsxs(_Fragment, { children: [showPreferencesButton && hasStoredChoice ? (_jsx("button", { type: "button", onClick: () => setOpen(true), className: classNames.preferencesButton, style: classNames.preferencesButton ? undefined : styles.preferencesButton, children: preferencesButtonLabel })) : null, open ? (_jsx("div", { className: classNames.panel, style: classNames.panel ? undefined : styles.panel, role: "dialog", "aria-modal": "false", "aria-label": title, children: _jsxs("div", { className: classNames.layout, style: classNames.layout ? undefined : styles.layout, children: [_jsxs("div", { children: [_jsx("p", { style: styles.title, children: title }), _jsx("p", { className: classNames.copy, style: classNames.copy ? undefined : styles.copy, children: copy }), _jsxs("div", { className: classNames.toggleGrid, style: classNames.toggleGrid ? undefined : styles.toggleGrid, children: [_jsx(ConsentToggle, { label: "Analytics", checked: draft.analytics, className: classNames.toggle, onChange: (analytics) => setDraft({ ...draft, analytics }) }), _jsx(ConsentToggle, { label: "Marketing", checked: draft.marketing, className: classNames.toggle, onChange: (marketing) => setDraft({ ...draft, marketing }) }), _jsx(ConsentToggle, { label: "Preferences", checked: draft.preferences, className: classNames.toggle, onChange: (preferences) => setDraft({ ...draft, preferences }) }), _jsxs("label", { className: classNames.toggle, style: classNames.toggle ? undefined : styles.toggle, children: [_jsx("span", { children: "Necessary" }), _jsx("span", { style: styles.alwaysOn, children: "Always on" })] })] })] }), _jsxs("div", { className: classNames.actions, style: classNames.actions ? undefined : styles.actions, children: [_jsx("button", { type: "button", onClick: () => save({ necessary: true, analytics: true, marketing: true, preferences: true }), className: classNames.primaryButton, style: classNames.primaryButton ? undefined : styles.primaryButton, children: acceptAllLabel }), _jsx("button", { type: "button", onClick: () => save(defaultNovaConsentCategories), className: classNames.secondaryButton, style: classNames.secondaryButton ? undefined : styles.secondaryButton, children: rejectAllLabel }), _jsx("button", { type: "button", onClick: () => save({ ...draft, necessary: true }), className: classNames.secondaryButton, style: classNames.secondaryButton ? undefined : styles.secondaryButton, children: saveLabel })] })] }) })) : null] }));
}
function ConsentToggle({ label, checked, className, onChange }) {
    return (_jsxs("label", { className: className, style: className ? undefined : styles.toggle, children: [_jsx("span", { children: label }), _jsx("input", { type: "checkbox", checked: checked, onChange: (event) => onChange(event.target.checked), style: styles.checkbox })] }));
}
const styles = {
    preferencesButton: {
        position: "fixed",
        bottom: 12,
        left: 12,
        zIndex: 50,
        borderRadius: 6,
        border: "1px solid #d8dee8",
        background: "#ffffff",
        color: "#334155",
        padding: "8px 12px",
        fontSize: 12,
        fontWeight: 700,
        boxShadow: "0 1px 6px rgba(15, 23, 42, 0.12)",
        cursor: "pointer"
    },
    panel: {
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: 50,
        maxWidth: 760,
        margin: "0 auto",
        borderRadius: 8,
        border: "1px solid #d8dee8",
        background: "#ffffff",
        padding: 16,
        boxShadow: "0 20px 55px rgba(15, 23, 42, 0.22)",
        color: "#0f172a"
    },
    layout: {
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 16
    },
    title: {
        margin: 0,
        fontSize: 14,
        fontWeight: 800,
        color: "#0f172a"
    },
    copy: {
        margin: "8px 0 0",
        fontSize: 14,
        lineHeight: 1.55,
        color: "#475569"
    },
    toggleGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 10,
        marginTop: 14
    },
    toggle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        borderRadius: 6,
        border: "1px solid #e2e8f0",
        padding: "9px 10px",
        fontSize: 14,
        fontWeight: 600,
        color: "#1e293b"
    },
    checkbox: {
        width: 16,
        height: 16,
        accentColor: "#1d4ed8"
    },
    alwaysOn: {
        fontSize: 11,
        fontWeight: 800,
        color: "#64748b",
        textTransform: "uppercase"
    },
    actions: {
        display: "flex",
        flexWrap: "wrap",
        gap: 8
    },
    primaryButton: {
        borderRadius: 6,
        border: "1px solid #1d4ed8",
        background: "#1d4ed8",
        color: "#ffffff",
        padding: "9px 14px",
        fontSize: 14,
        fontWeight: 800,
        cursor: "pointer"
    },
    secondaryButton: {
        borderRadius: 6,
        border: "1px solid #d8dee8",
        background: "#ffffff",
        color: "#334155",
        padding: "9px 14px",
        fontSize: 14,
        fontWeight: 800,
        cursor: "pointer"
    }
};
//# sourceMappingURL=nova-consent-banner.js.map