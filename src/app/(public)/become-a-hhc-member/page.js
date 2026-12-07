import MembershipOnboardingView from "@/components/public/MembershipOnboardingView";
import { getPlansByCategory } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Become an HHC Member",
  description: "Apply to become an official Happy Hotelier Club member and join India's premier hotelier community.",
};

export default async function BecomeMemberPage() {
  const plans = await getPlansByCategory("hotelier");
  const serialized = plans.map((p) => ({ ...p, _id: String(p._id) }));

  return (
    <MembershipOnboardingView
      category="hotelier"
      initialPlans={serialized}
    />
  );
}
