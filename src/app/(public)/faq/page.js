import { SectionBadge } from "@/components/public/SectionUi";
import { getFaqsList } from "@/lib/publicData";
import { stripHtml } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Frequently Asked Questions",
  description: "Common questions about HHC membership, vendor listings, student benefits, and events.",
};

export default async function FaqPage() {
  const faqs = await getFaqsList();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripHtml(f.answer),
      },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div>
        <SectionBadge>Help Center</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-4">
        {faqs.map((faq) => (
          <details
            key={faq._id}
            className="group rounded-2xl border border-border bg-card p-6 open:shadow-sm"
          >
            <summary className="cursor-pointer list-none font-serif text-xl font-bold text-foreground flex items-center justify-between gap-4">
              <span>{faq.question}</span>
              <span className="text-primary text-lg group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <div
              className="hhc-prose mt-4 border-t border-border pt-4 text-sm text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: faq.answer }}
            />
          </details>
        ))}
      </div>
    </div>
  );
}
