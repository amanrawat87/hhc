import VendorTierPage from "@/components/public/VendorTierPage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Star Vendors | Verified Hospitality Partners",
  description:
    "Explore HHC Star Vendors — premier strategic hospitality suppliers and marquee solution partners across India.",
};

export default function StarVendorsPage() {
  return <VendorTierPage tier="Star" />;
}
