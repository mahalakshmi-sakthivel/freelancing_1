import { describe, it, expect } from "vitest";
import {
  WOMENS_DESIGNER_BLOUSES,
  WOMENS_CHURIDAR_SALWAR,
  WOMENS_KURTIS,
  WOMENS_TRADITIONAL_WEAR,
  GIRLS_COLLECTION_ITEMS,
  KIDS_GIRLS_ONLY_ITEMS,
  BRIDAL_STUDIO_ITEMS,
  SERVICES_CATALOG,
  ALL_GALLERY_ITEMS,
} from "@/data/catalogue";
import { DEFAULT_BOUTIQUE_CONFIG } from "@/config/boutique";

describe("Boutique catalogue & content rules", () => {
  it("contains all required garment counts with distinct individual image slots", () => {
    expect(WOMENS_DESIGNER_BLOUSES).toHaveLength(13);
    expect(WOMENS_CHURIDAR_SALWAR).toHaveLength(6);
    expect(WOMENS_KURTIS).toHaveLength(6);
    expect(WOMENS_TRADITIONAL_WEAR).toHaveLength(3);
    expect(GIRLS_COLLECTION_ITEMS).toHaveLength(4);
    expect(KIDS_GIRLS_ONLY_ITEMS).toHaveLength(4);
    expect(BRIDAL_STUDIO_ITEMS).toHaveLength(6);
    expect(SERVICES_CATALOG).toHaveLength(12);

    const imagePaths = ALL_GALLERY_ITEMS.map((item) => item.imageSrc);
    expect(new Set(imagePaths).size).toBe(ALL_GALLERY_ITEMS.length);
  });

  it("strictly excludes boys and boys' clothing everywhere", () => {
    const serialized = JSON.stringify(ALL_GALLERY_ITEMS).toLowerCase();
    expect(serialized).not.toMatch(/\bboy\b|\bboys\b|\bboys'\b/);
  });

  it("preserves exact promotional offer wording without extra conditions", () => {
    expect(DEFAULT_BOUTIQUE_CONFIG.exactOfferText).toBe(
      "Get 50% OFF on Saree Pre-Pleating when you book Bridal Blouse Stitching."
    );
  });
});
