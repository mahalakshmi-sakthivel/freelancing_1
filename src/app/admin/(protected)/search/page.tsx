import { Suspense } from "react";
import { UniversalSearchClient } from "@/components/admin/UniversalSearchClient";
import { LoadingSkeleton } from "@/components/ui/States";

export default function UniversalSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <LoadingSkeleton className="h-12 w-72" />
          <LoadingSkeleton className="h-28 w-full" />
          <LoadingSkeleton className="h-64 w-full" />
        </div>
      }
    >
      <UniversalSearchClient />
    </Suspense>
  );
}
