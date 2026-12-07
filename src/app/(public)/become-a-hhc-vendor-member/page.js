import MembershipOnboardingView from "@/components/public/MembershipOnboardingView";
import { getPlansByCategory } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Become a HHC Vendor Member",
  description: "Partner with Happy Hotelier Club as a verified hospitality vendor across Star, Preferred, or Listed tiers.",
};

export default async function BecomeVendorMemberPage() {
  const plans = await getPlansByCategory("vendor");
  const serialized = plans.map((p) => ({ ...p, _id: String(p._id) }));

  return (
    <MembershipOnboardingView
      category="vendor"
      initialPlans={serialized}
    />
  );
}
