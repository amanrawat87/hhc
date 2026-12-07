import MembersDirectoryClient from "@/components/public/MembersDirectoryClient";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "Our Elite Members",
  description: "Explore Happy Hotelier Club Elite hospitality leaders across India.",
};

export default function EliteMembersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl">
        <SectionBadge>Senior Leadership Circle</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Our Elite Members
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Discover seasoned hospitality executives and senior leaders in the HHC Elite directory.
        </p>
      </div>
      <MembersDirectoryClient defaultCategory="Elite" title="Elite Members" />
    </div>
  );
}
