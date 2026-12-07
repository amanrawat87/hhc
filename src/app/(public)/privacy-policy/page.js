import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Happy Hotelier Club website and member services.",
};

export default async function PrivacyPolicyPage() {
  const page = await getCmsPageBySlug(["privacy-policy"]);
  return (
    <CmsArticleView
      page={page}
      fallbackTitle="Privacy Policy"
      fallbackDescription="Happy Hotelier Club respects member privacy and safeguards personal contact details, membership applications, and payment transactions."
    />
  );
}
