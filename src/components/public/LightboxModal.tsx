"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { GarmentItem } from "@/data/catalogue";

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: {
  items: GarmentItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const currentItem =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length
      ? items[activeIndex]
      : null;

  React.useEffect(() => {
    if (activeIndex === null) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && items.length > 0) {
        onNavigate((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === "ArrowRight" && items.length > 0) {
        onNavigate((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length, onClose, onNavigate]);

  if (activeIndex === null || !currentItem) return null;

  const prevIndex = (activeIndex - 1 + items.length) % items.length;
  const nextIndex = (activeIndex + 1) % items.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.name} gallery preview`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-deep-brown/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl bg-cream-surface border border-light-sand rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh]">
        <div className="md:col-span-7 relative bg-soft-beige aspect-[3/4] md:aspect-auto md:min-h-[460px]">
          <Image
            src={currentItem.imageSrc}
            alt={currentItem.imageAlt}
            fill
            sizes="(max-width: 768px) 95vw, 520px"
            className="object-cover"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous design"
                onClick={() => onNavigate(prevIndex)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-cream-surface/90 border border-light-sand text-deep-brown hover:bg-soft-beige transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next design"
                onClick={() => onNavigate(nextIndex)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-cream-surface/90 border border-light-sand text-deep-brown hover:bg-soft-beige transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6 overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
                  Reference Design ({activeIndex + 1} of {items.length})
                </p>
                <h2 className="font-headline-md text-headline-md text-deep-brown mt-1">
                  {currentItem.name}
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="p-1.5 rounded-lg text-warm-grey hover:bg-soft-beige hover:text-deep-brown transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="font-body-md text-body-md text-on-surface-variant">
              {currentItem.description}
            </p>

            <div className="flex flex-wrap gap-2">
              {currentItem.galleryCategories.map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-1 rounded-lg bg-soft-beige border border-light-sand font-caption text-caption text-deep-brown"
                >
                  {cat}
                </span>
              ))}
            </div>

            <p className="font-caption text-caption text-warm-grey border-t border-light-sand pt-3">
              Sample reference visual for silhouette and craftsmanship inspiration. Custom colours, fabrics, and embroidery patterns are tailored to your requirements.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link
              href={`/contact?service=${encodeURIComponent(currentItem.name)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary-container text-cream-surface font-label-lg text-label-lg px-5 py-2.5 rounded-lg hover:bg-primary transition-colors"
            >
              <span>Enquire About This Style</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(prevIndex)}
                className="text-label-sm font-label-sm text-primary hover:text-secondary px-2 py-1"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => onNavigate(nextIndex)}
                className="text-label-sm font-label-sm text-primary hover:text-secondary px-2 py-1"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
