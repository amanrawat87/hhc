import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HHC Lifestyle & Experiences",
  description: "Explore the hospitality lifestyle initiatives curated by Happy Hotelier Club.",
};

export default async function LifestylePage() {
  const page = await getCmsPageBySlug(["l-style"]);
  return (
    <CmsArticleView
      page={page}
      fallbackTitle="HHC Lifestyle"
      fallbackDescription="Curated experiences, wellness initiatives, culinary showcases, and cultural fellowships for modern hoteliers."
    />
  );
}
