import { redirect } from "next/navigation";
import { LEGACY_CMS_CATEGORY_SLUGS } from "@/lib/legacyRedirects";

export default async function LegacyPageIndex({ searchParams }) {
  const params = await searchParams;
  const cid = String(params?.cid || params?.id || "").trim();
  const slug = LEGACY_CMS_CATEGORY_SLUGS[cid];
  redirect(slug ? `/${slug}` : "/about-us");
}
