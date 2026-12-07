import EnquiryForm from "@/components/public/EnquiryForm";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "Careers & Opportunities",
  description: "Apply for hospitality openings, internships, and roles with Happy Hotelier Club.",
};

export default function CareerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-8">
      <div>
        <SectionBadge>Hospitality Talent</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Careers &amp; Talent Desk
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Share your resume and hospitality background to be considered for HHC roles and partner hotel placements.
        </p>
      </div>
      <EnquiryForm
        sourceType="career"
        title="Submit Your Application"
        showDesignation
        showSubject
        showAttachment
        submitLabel="Submit Application"
      />
    </div>
  );
}
