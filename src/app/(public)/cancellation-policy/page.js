import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cancellation & Refund Policy",
  description: "Cancellation policy for Happy Hotelier Club events and memberships.",
};

export default async function CancellationPolicyPage() {
  const page = await getCmsPageBySlug(["cancellation-policy"]);
  return (
    <CmsArticleView
      page={page}
      fallbackTitle="Cancellation Policy"
      fallbackDescription="Guidelines for membership renewals, masterclass seat transfers, and event cancellations."
    />
  );
}
