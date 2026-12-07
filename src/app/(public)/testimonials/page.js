import { SectionBadge } from "@/components/public/SectionUi";
import { TestimonialCard } from "@/components/public/TestimonialsShowcase";
import { getTestimonialsList } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Member Testimonials",
  description: "Read what hoteliers and hospitality partners say about Happy Hotelier Club.",
};

export default async function TestimonialsPage() {
  const items = await getTestimonialsList();

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <SectionBadge>Community Stories</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Testimonials
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, idx) => (
          <TestimonialCard key={item._id || idx} item={item} index={idx} />
        ))}
      </div>
    </div>
  );
}
