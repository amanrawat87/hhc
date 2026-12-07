import { redirect } from "next/navigation";
import { LEGACY_VENDOR_TYPE_MAP } from "@/lib/legacyRedirects";

export const dynamic = "force-dynamic";

export default async function VendorsLegacyRedirectPage({ searchParams }) {
  const params = await searchParams;
  const rawType = String(params?.tier || params?.type || "").toLowerCase();
  const mappedTier = LEGACY_VENDOR_TYPE_MAP[rawType];
  const targetSlug =
    mappedTier === "preferred"
      ? "preferred"
      : mappedTier === "listed"
        ? "listed"
        : "star";

  const sub = String(params?.subcategory || "").trim();
  const qs = sub && sub !== "all" ? `?subcategory=${encodeURIComponent(sub)}` : "";
  redirect(`/vendors/${targetSlug}${qs}`);
}
