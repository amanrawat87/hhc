import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Return Policy",
  description: "Return policy for Happy Hotelier Club memberships, event passes, and merchandise.",
};

export default async function ReturnPolicyPage() {
  const page = await getCmsPageBySlug(["return-policy"]);
  return (
    <CmsArticleView
      page={page}
      fallbackTitle="Return Policy"
      fallbackDescription="Please contact Happy Hotelier Club support regarding membership or event booking queries."
    />
  );
}
