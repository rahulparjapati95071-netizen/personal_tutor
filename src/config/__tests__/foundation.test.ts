import { describe, expect, it } from "vitest";
import { brandConfig, type LanguageCode } from "@/config/brand";
import { pricingPlans } from "@/config/pricing";
import { publicNavItems } from "@/config/navigation";
import { landingContent } from "@/content/landing";

const languages: LanguageCode[] = ["en", "hi", "hinglish"];

describe("Phase 1 Foundation Configuration", () => {
  it("exposes a complete configurable brand identity", () => {
    expect(brandConfig.name.length).toBeGreaterThan(0);
    expect(brandConfig.colors.primary).toBe("#4F46E5");
    expect(brandConfig.supportedClasses).toContain("Class 9");
    expect(brandConfig.supportedClasses).toContain("Class 10");
    for (const lang of languages) {
      expect(brandConfig.tagline[lang].length).toBeGreaterThan(5);
      expect(brandConfig.description[lang].length).toBeGreaterThan(10);
    }
  });

  it("defines Free, Basic, Pro, and Premium pricing tiers cleanly", () => {
    expect(pricingPlans.map((p) => p.id)).toEqual(["free", "basic", "pro", "premium"]);
    expect(pricingPlans[0].monthlyInr).toBe(0);
    for (const plan of pricingPlans) {
      for (const lang of languages) {
        expect(plan.name[lang].length).toBeGreaterThan(0);
        expect(plan.features[lang].length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("provides full trilingual copy for hero, features, how-it-works, and FAQ", () => {
    for (const lang of languages) {
      expect(landingContent.hero.headline[lang].length).toBeGreaterThan(0);
      expect(landingContent.features.items).toHaveLength(8);
      expect(landingContent.howItWorks.steps).toHaveLength(4);
      expect(landingContent.faq.items[lang].length).toBeGreaterThanOrEqual(5);
    }
  });

  it("has valid navigation links with translations", () => {
    for (const item of publicNavItems) {
      expect(item.href.startsWith("/")).toBe(true);
      for (const lang of languages) {
        expect(item.label[lang].length).toBeGreaterThan(0);
      }
    }
  });
});
