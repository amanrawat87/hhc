import MembersDirectoryClient from "@/components/public/MembersDirectoryClient";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "Our Proud Members Directory",
  description: "Search and filter Happy Hotelier Club members by classification, property type, zone, and name.",
};

export default function ProudMembersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl">
        <SectionBadge>Hospitality Directory</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Our Proud Members
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Connect with general managers, chefs, directors, and hospitality leaders across India.
        </p>
      </div>
      <MembersDirectoryClient title="Proud Members" />
    </div>
  );
}
