import VendorTierPage from "@/components/public/VendorTierPage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Listed Vendors | Verified Hospitality Partners",
  description:
    "Explore HHC Listed Vendors — verified hospitality suppliers and regional specialists across India.",
};

export default function ListedVendorsPage() {
  return <VendorTierPage tier="Listed" />;
}
