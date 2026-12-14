import type { Metadata } from "next";
import { GalleryClient } from "@/components/public/GalleryClient";

export const metadata: Metadata = {
  title: "Design Gallery",
  description:
    "Filterable design gallery showcasing South Indian bridal blouses, handwork details, churidars, kurtis, and girls' ethnic wear.",
};

export default function GalleryPage() {
  return <GalleryClient />;
}
