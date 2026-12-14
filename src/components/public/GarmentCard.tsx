"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GarmentItem } from "@/data/catalogue";
import { cn } from "@/lib/utils";

export function GarmentCard({
  item,
  onEnquire,
  onPreview,
  compact = false,
}: {
  item: GarmentItem;
  onEnquire?: (item: GarmentItem) => void;
  onPreview?: (item: GarmentItem) => void;
  compact?: boolean;
}) {
  return (
    <article className="group bg-cream-surface border border-light-sand rounded-xl overflow-hidden hover:border-secondary transition-colors duration-200 flex flex-col">
      <div
        className={cn(
          "relative overflow-hidden bg-soft-beige",
          compact ? "aspect-[4/5]" : "aspect-[3/4]"
        )}
      >
        {onPreview ? (
          <button
            type="button"
            onClick={() => onPreview(item)}
            aria-label={`View ${item.name} in lightbox`}
            className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Image
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              quality={90}
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
              className={cn(
                "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                item.objectPosition === "top"
                  ? "object-top"
                  : item.objectPosition === "bottom"
                  ? "object-bottom"
                  : "object-center"
              )}
            />
          </button>
        ) : (
          <Image
            src={item.imageSrc}
            alt={item.imageAlt}
            fill
            quality={90}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
              item.objectPosition === "top"
                ? "object-top"
                : item.objectPosition === "bottom"
                ? "object-bottom"
                : "object-center"
            )}
          />
        )}

        {item.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm border border-light-sand/80">
            {item.badge}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-deep-brown">
            {item.name}
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1.5">
            {item.description}
          </p>
        </div>

        <div className="pt-3 border-t border-light-sand flex items-center justify-between gap-2">
          <span className="font-caption text-caption text-warm-grey">
            {item.detailNote ?? "Reference Design"}
          </span>

          {onEnquire ? (
            <button
              type="button"
              onClick={() => onEnquire(item)}
              className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
            >
              <span>Enquire</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={`/contact?service=${encodeURIComponent(item.name)}`}
              className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
            >
              <span>Enquire</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
