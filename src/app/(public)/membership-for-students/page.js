import MembershipOnboardingView from "@/components/public/MembershipOnboardingView";
import { getPlansByCategory } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Membership for Hospitality Students",
  description: "Mentorship, industry workshops, and hospitality networking designed for students and young talent.",
};

export default async function StudentMembershipPage() {
  const plans = await getPlansByCategory("student");
  const serialized = plans.map((p) => ({ ...p, _id: String(p._id) }));

  return (
    <MembershipOnboardingView
      category="student"
      initialPlans={serialized}
    />
  );
}
