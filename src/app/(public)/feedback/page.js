import EnquiryForm from "@/components/public/EnquiryForm";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "Share Feedback",
  description: "Share feedback about Happy Hotelier Club events, directory listings, or member services.",
};

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-8">
      <div>
        <SectionBadge>Member Experience</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Share Your Feedback
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Your suggestions help us craft better conclaves, workshops, and industry resources.
        </p>
      </div>
      <EnquiryForm
        sourceType="feedback"
        title="Feedback Form"
        showDesignation
        submitLabel="Submit Feedback"
      />
    </div>
  );
}
