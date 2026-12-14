"use client";

import * as React from "react";
import {
  ALL_GALLERY_ITEMS,
  type GalleryFilterCategory,
} from "@/data/catalogue";
import { GarmentCard } from "./GarmentCard";
import { LightboxModal } from "./LightboxModal";
import { cn } from "@/lib/utils";

const GALLERY_FILTERS: GalleryFilterCategory[] = [
  "All",
  "Blouses",
  "Bridal",
  "Churidar/Salwar",
  "Kurtis",
  "Traditional Wear",
  "Girls' Wear",
  "Kids' Girls' Wear",
  "Handwork",
];

export function GalleryClient() {
  const [activeFilter, setActiveFilter] =
    React.useState<GalleryFilterCategory>("All");
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const filteredItems = React.useMemo(() => {
    if (activeFilter === "All") return ALL_GALLERY_ITEMS;
    return ALL_GALLERY_ITEMS.filter((item) =>
      item.galleryCategories.includes(activeFilter)
    );
  }, [activeFilter]);

  return (
    <>
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-8 md:pt-16">
        <div className="space-y-4 border-b border-light-sand pb-8">
          <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
            Lookbook &amp; Craft Archive
          </p>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
            Design Gallery
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Browse individual silhouettes, embroidery techniques, and traditional South Indian ensembles. Click any design to inspect it in the gallery lightbox.
          </p>
          <p className="font-caption text-caption text-warm-grey">
            Note: Designs displayed here are curated sample/reference styles illustrating silhouette and handwork options—not claimed as completed customer commissions until owner portfolio photography is uploaded.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Gallery Category Filters"
          className="pt-6 flex flex-wrap items-center gap-2.5"
        >
          {GALLERY_FILTERS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveFilter(cat);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "px-3.5 py-2 rounded-lg font-label-lg text-label-lg border transition-colors",
                  active
                    ? "bg-primary-container text-cream-surface border-primary-container"
                    : "bg-cream-surface text-deep-brown border-light-sand hover:border-secondary"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <p className="font-label-sm text-label-sm text-warm-grey mt-4">
          Showing {filteredItems.length} reference designs
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        {filteredItems.length === 0 ? (
          <div className="bg-cream-surface border border-light-sand rounded-xl p-10 text-center">
            <p className="font-headline-sm text-headline-sm text-deep-brown">
              No designs match this filter yet
            </p>
            <p className="font-body-md text-body-md text-warm-grey mt-1">
              Select another category or reset to All to browse the complete lookbook.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item, idx) => (
              <GarmentCard
                key={item.id}
                item={item}
                onPreview={() => setLightboxIndex(idx)}
              />
            ))}
          </div>
        )}
      </section>

      <LightboxModal
        items={filteredItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </>
  );
}
