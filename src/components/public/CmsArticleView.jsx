import { SectionBadge, ActionButton } from "@/components/public/SectionUi";

export default function CmsArticleView({
  page,
  fallbackTitle = "Happy Hotelier Club",
  fallbackDescription = "",
}) {
  return (
    <article className="mx-auto max-w-5xl px-4 py-[60px] sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-12">
        <SectionBadge>Happy Hotelier Club</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {page?.title || fallbackTitle}
        </h1>
        {page?.subname && (
          <p className="mt-2 text-lg text-muted-foreground">{page.subname}</p>
        )}

        {page?.image && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={page.image}
              alt={page.title || fallbackTitle}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8">
          {page?.content ? (
            <div
              className="hhc-prose"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          ) : (
            <p className="text-base leading-relaxed text-muted-foreground">
              {fallbackDescription ||
                "Explore our nationwide hospitality network, events, and initiatives."}
            </p>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-6">
          <ActionButton href="/become-a-hhc-member" variant="primary">
            Join HHC Membership
          </ActionButton>
          <ActionButton href="/contact-us" variant="outline">
            Contact Our Team
          </ActionButton>
        </div>
      </div>
    </article>
  );
}
