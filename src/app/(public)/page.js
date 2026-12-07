import HeroCarousel from "@/components/public/HeroCarousel";
import AboutHhcSection from "@/components/public/AboutHhcSection";
import JourneyShowcase from "@/components/public/JourneyShowcase";
import FoundersSpotlight from "@/components/public/FoundersSpotlight";
import MembersBentoGrid from "@/components/public/MembersBentoGrid";
import AdvisoryShowcaseGrid from "@/components/public/AdvisoryShowcaseGrid";
import AssociatesCarousel from "@/components/public/AssociatesCarousel";
import HappyMomentsBento from "@/components/public/HappyMomentsBento";
import TestimonialsShowcase from "@/components/public/TestimonialsShowcase";
import InstagramReelsSection from "@/components/public/InstagramReelsSection";
import MediaCoveragesSection from "@/components/public/MediaCoveragesSection";
import SignatureEventsSection from "@/components/public/SignatureEventsSection";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";
import { getHomepageData } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = (await getHomepageData()) || {};
  const {
    banners = [],
    aboutPage,
    counters = [],
    works = [],
    upcomingEvents = [],
    pastEvents = [],
    founders = [],
    homeMembers = [],
    advisory = [],
    moments = [],
    associates = [],
    reels = [],
    testimonials = [],
  } = data;

  const isSharpMemberPhoto = (m) =>
    Boolean(m?.image) &&
    (!/\/uploads\/legacy\/page\//.test(m.image) ||
      /\/(168146[45]\d+|1688818526|168570(2104|3261|3377|3923|4064|4116)|1789376449|1764158635|1752644848|164561(4965|5028|5062|5082|5215|5254|5582|5595|5646|7819|7892|7997|8020|8036)|164862(3929|4640)|1637212929|165121(1637|1988))_/i.test(
        m.image
      ));
  const seenMemberImgs = new Set();
  const bentoMembers = [];
  for (const m of [
    ...homeMembers.filter(isSharpMemberPhoto),
    ...homeMembers.filter((m) => m?.image && !isSharpMemberPhoto(m)),
  ]) {
    if (!seenMemberImgs.has(m.image)) {
      seenMemberImgs.add(m.image);
      bentoMembers.push(m);
    }
  }

  return (
    <div className="bg-background text-foreground">
      {/* Section 1: Redesigned Hero */}
      <HeroCarousel banners={banners} />

      {/* Section 2: About HHC */}
      <AboutHhcSection
        aboutPage={aboutPage}
        counters={counters}
        variant="home"
        ctaHref="/about-us"
        ctaLabel="Who We Are"
      />

      {/* Section 3: Interactive How HHC Works */}
      <JourneyShowcase steps={works} />

      {/* Section 4: Events Showcase */}
      <SignatureEventsSection
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
      />

      {/* Section 5: Editorial Founders Spotlight (Scroll 01 -> 02) */}
      <FoundersSpotlight founders={founders} />

      {/* Section 6: Proud Members Interactive Bento Grid */}
      <MembersBentoGrid members={bentoMembers} />

      {/* Section 7: Advisory Board */}
      {advisory.length > 0 && (
        <section
          className="relative overflow-hidden border-y border-white/10 py-[60px] text-white"
          style={{
            backgroundColor: "#01040e",
            backgroundImage:
              "radial-gradient(ellipse at 52% 45%, rgba(2, 6, 18, 0.14) 0%, rgba(2, 6, 18, 0.72) 72%, rgba(1, 4, 14, 0.94) 100%), url('/uploads/founders/founders-bg-swirl.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <ScrollRevealSection className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <AdvisoryShowcaseGrid advisors={advisory} />
          </ScrollRevealSection>
        </section>
      )}

      {/* Section 8: Standalone Trusted Associates & Collaborations Smooth Slider */}
      <AssociatesCarousel associates={associates} />

      {/* Section 9: Happy Moments Bento Gallery */}
      <HappyMomentsBento moments={moments} />

      {/* Section 10: Member Voices Testimonials Slider */}
      <TestimonialsShowcase testimonials={testimonials} />

      {/* Section 11: Follow Us On Instagram Reels Carousel */}
      <InstagramReelsSection reels={reels} />

      {/* Section 12: Our Media Coverages Carousel */}
      <MediaCoveragesSection />
    </div>
  );
}
