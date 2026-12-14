import type { Metadata } from "next";
import { Suspense } from "react";
import { WomenCollectionClient } from "@/components/public/WomenCollectionClient";
import { LoadingSkeleton } from "@/components/ui/States";

export const metadata: Metadata = {
  title: "Women's Collection",
  description:
    "Explore bespoke South Indian women's designer blouses, churidar & salwar suits, kurtis, half sarees, long frocks, and lehenga cholis.",
};

export default function WomenCollectionPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-16 space-y-6">
          <LoadingSkeleton className="h-12 w-72" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <LoadingSkeleton className="aspect-[3/4]" />
            <LoadingSkeleton className="aspect-[3/4]" />
            <LoadingSkeleton className="aspect-[3/4]" />
            <LoadingSkeleton className="aspect-[3/4]" />
          </div>
        </div>
      }
    >
      <WomenCollectionClient />
    </Suspense>
  );
}
