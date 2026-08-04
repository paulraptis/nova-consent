const publisherProducts = new Set(["adsense", "ad_manager", "admob"]);
const googleAdProducts = new Set(["google_ads", "adsense", "ad_manager", "admob"]);
export function manifestUsesGooglePublisherAds(manifest) {
    return manifest.googleProducts.some((product) => publisherProducts.has(product));
}
export function manifestUsesGoogleAdProducts(manifest) {
    return manifest.googleProducts.some((product) => googleAdProducts.has(product));
}
export function createNovaPolicyLinksFromManifest(manifest, locale = "en") {
    const labels = locale === "pl"
        ? { cookie: "Polityka cookies", privacy: "Polityka prywatności", terms: "Regulamin" }
        : { cookie: "Cookie policy", privacy: "Privacy policy", terms: "Terms" };
    const links = [];
    if (manifest.policyUrls.cookie)
        links.push({ label: labels.cookie, href: manifest.policyUrls.cookie });
    if (manifest.policyUrls.privacy)
        links.push({ label: labels.privacy, href: manifest.policyUrls.privacy });
    if (manifest.policyUrls.terms)
        links.push({ label: labels.terms, href: manifest.policyUrls.terms });
    return links;
}
export function createNovaAdTechDisclosure(manifest) {
    const providers = manifest.adTechProviders.map((provider) => ({
        name: provider.name,
        categories: provider.categories,
        products: provider.products ?? [],
        purposes: provider.purposes,
        privacyPolicyUrl: provider.privacyPolicyUrl,
        googleAdTechProviderId: provider.googleAdTechProviderId
    }));
    return {
        siteId: manifest.siteId,
        domain: manifest.domain,
        cmpMode: manifest.cmpMode,
        googleProducts: manifest.googleProducts,
        googleAdDataDisclosureUrl: manifest.googleAdDataDisclosureUrl,
        providers
    };
}
export function validateNovaCookiesManifest(manifest) {
    const issues = [];
    if (manifest.schemaVersion !== 1)
        issues.push("schemaVersion must be 1.");
    if (!manifest.siteId)
        issues.push("siteId is required.");
    if (!manifest.domain)
        issues.push("domain is required.");
    if (!manifest.copy.version)
        issues.push("copy.version is required.");
    if (!manifest.policyUrls.cookie)
        issues.push("policyUrls.cookie is required.");
    if (!manifest.policyUrls.privacy)
        issues.push("policyUrls.privacy is required.");
    if (!manifest.cookieDeclarationLastUpdated)
        issues.push("cookieDeclarationLastUpdated is required.");
    if (manifestUsesGoogleAdProducts(manifest) && !manifest.googleAdDataDisclosureUrl) {
        issues.push("googleAdDataDisclosureUrl is required when Google ad products are used.");
    }
    if (manifestUsesGooglePublisherAds(manifest) && manifest.cmpMode === "nova") {
        issues.push("Google publisher ads require google_publisher_tcf or external_certified_tcf CMP mode.");
    }
    if (manifest.cmpMode === "google_publisher_tcf" && manifest.certifiedCmp?.provider !== "google_privacy_messaging") {
        issues.push("google_publisher_tcf mode requires certifiedCmp.provider to be google_privacy_messaging.");
    }
    if (manifest.cmpMode === "external_certified_tcf" && manifest.certifiedCmp?.provider !== "external_certified_tcf") {
        issues.push("external_certified_tcf mode requires certifiedCmp.provider to be external_certified_tcf.");
    }
    if ((manifest.cmpMode === "google_publisher_tcf" || manifest.cmpMode === "external_certified_tcf") && manifest.regionPolicy !== "eea_uk_ch") {
        issues.push("Publisher TCF modes must use the eea_uk_ch region policy.");
    }
    const hasUnclassified = manifest.cookieDeclarations.some((declaration) => declaration.category === "unclassified");
    if (hasUnclassified && !manifest.legalApproval?.unclassifiedVendorsApproved) {
        issues.push("Unclassified cookie declarations require explicit legal approval.");
    }
    if (manifest.qa.status === "approved") {
        if (!manifest.qa.evidencePath)
            issues.push("Approved QA status requires qa.evidencePath.");
        if (!manifest.legalApproval) {
            issues.push("Approved QA status requires legalApproval.");
        }
        else {
            if (!manifest.legalApproval.regionPolicyApproved)
                issues.push("Legal approval must approve the region policy.");
            if (!manifest.legalApproval.vendorDeclarationApproved)
                issues.push("Legal approval must approve vendor declarations.");
            if (manifest.cmpMode === "nova" && !manifest.legalApproval.customCmpPostureApproved) {
                issues.push("Nova-only production use requires legal approval for the custom CMP posture.");
            }
            if (manifestUsesGooglePublisherAds(manifest) && !manifest.legalApproval.googlePublisherTcfApproved) {
                issues.push("Google publisher ad use requires legal approval for certified TCF posture.");
            }
        }
    }
    return issues;
}
//# sourceMappingURL=manifest.js.map