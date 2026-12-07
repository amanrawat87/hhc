import GalleryClient from "@/components/public/GalleryClient";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "Photo Gallery",
  description: "Explore photo albums from Happy Hotelier Club conclaves, masterclasses, and regional networking meets.",
};

export default function PhotoGalleryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl">
        <SectionBadge>Visual Archive</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Photo Gallery
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Moments from HHC events, workshops, and industry celebrations across India.
        </p>
      </div>
      <GalleryClient />
    </div>
  );
}
