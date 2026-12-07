import { notFound } from "next/navigation";
import CmsArticleView from "@/components/public/CmsArticleView";
import { getCmsPageBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getCmsPageBySlug(slug);
  if (!page) return { title: "Page Not Found" };
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || undefined,
    keywords: page.metaKeyword || undefined,
  };
}

export default async function DynamicCmsPage({ params }) {
  const { slug } = await params;
  const page = await getCmsPageBySlug(slug);
  if (!page) notFound();
  return <CmsArticleView page={page} />;
}
