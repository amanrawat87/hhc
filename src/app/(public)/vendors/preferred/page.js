import VendorTierPage from "@/components/public/VendorTierPage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Preferred Vendors | Verified Hospitality Partners",
  description:
    "Explore HHC Preferred Vendors — trusted hospitality suppliers and recurring service partners across India.",
};

export default function PreferredVendorsPage() {
  return <VendorTierPage tier="Preferred" />;
}
