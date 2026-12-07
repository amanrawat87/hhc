import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shipping Policy",
  description: "Shipping policy for Happy Hotelier Club kits, badges, and merchandise.",
};

export default async function ShippingPolicyPage() {
  const page = await getCmsPageBySlug(["shipping-policy"]);
  return (
    <CmsArticleView
      page={page}
      fallbackTitle="Shipping Policy"
      fallbackDescription="Delivery timelines and dispatch guidelines for physical membership kits and event materials."
    />
  );
}
