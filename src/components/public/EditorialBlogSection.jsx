import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, User } from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import { cleanStepText } from "@/lib/sanitize";

function formatBlogDate(rawDate = "") {
  const clean = String(rawDate || "").trim();
  if (!clean) return "";
  const parsed = new Date(clean);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getCleanBlogCategory(cat = "") {
  const formatted = cleanStepText(cat || "Hospitality", false)
    .replace(/-/g, " ")
    .trim();
  return formatted || "Hospitality";
}

function getReadableSummary(post) {
  const excerpt = cleanStepText(post?.excerpt || "", false).trim();
  const metaDesc = cleanStepText(post?.metaDescription || "", false).trim();
  if (
    (!excerpt || /^(description goes here|test desc)$/i.test(excerpt)) &&
    metaDesc
  ) {
    return metaDesc;
  }
  return excerpt || metaDesc;
}

function canUseNextImage(src = "") {
  return (
    typeof src === "string" &&
    (src.startsWith("/") ||
      /^https:\/\/(res\.cloudinary\.com|i\.ytimg\.com)\//i.test(src))
  );
}

export function BlogPostCard({ post, featured = false }) {
  const category = getCleanBlogCategory(post?.category);
  const dateLabel = formatBlogDate(post?.publishedDate || post?.createdAt);
  const summary = getReadableSummary(post);
  const author = cleanStepText(post?.authorName || "HHC Editorial", false);
  const useNextImg = canUseNextImage(post?.image);

  if (featured) {
    return (
      <Link
        href={`/blog/${post.slug}`}
        data-blog-card="featured"
        className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-[#0b3b6e]/12 bg-white shadow-[0_18px_42px_-18px_rgba(6,21,41,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2491e4]/40 hover:shadow-[0_26px_54px_-18px_rgba(36,145,228,0.22)] lg:grid-cols-12"
      >
        {/* Featured Editorial Photo */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#061529] lg:col-span-5 lg:aspect-auto lg:min-h-[300px]">
          {post?.image &&
            (useNextImg ? (
              <Image
                src={post.image}
                alt={post.title}
                fill
                sizes="(max-width: 1024px) 100vw, 520px"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              </>
            ))}

          <span className="absolute left-4 top-4 z-10 inline-flex items-center rounded-full border border-white/20 bg-[#061529]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#7cc4fa]">
            {category}
          </span>
        </div>

        {/* Featured Content Body */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-9">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center rounded-full bg-[#2491e4]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0b3b6e]">
                Featured Journal
              </span>
              {dateLabel && (
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-[#2491e4]" />
                  {dateLabel}
                </span>
              )}
            </div>

            <h3 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-[#061529] transition-colors group-hover:text-[#2491e4] sm:text-3xl">
              {post.title}
            </h3>

            {summary && (
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                {summary}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2491e4]/20 bg-[#f0f7ff] text-[#0b3b6e]">
                <User className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="font-bold text-[#061529]">{author}</p>
                <p className="text-[11px] text-slate-500">HHC Editorial Desk</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 rounded-xl border border-[#0b3b6e]/15 bg-[#f4f8ff] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0b3b6e] transition-colors group-hover:border-[#2491e4] group-hover:bg-[#2491e4] group-hover:text-white">
              <span>Read Article</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      data-blog-card="grid"
      className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#0b3b6e]/12 bg-white shadow-[0_12px_30px_-16px_rgba(6,21,41,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2491e4]/40 hover:shadow-[0_22px_44px_-16px_rgba(36,145,228,0.22)]"
    >
      {post?.image && (
        <div className="relative aspect-[16/10] overflow-hidden bg-[#061529]">
          {useNextImg ? (
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 390px"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image}
                alt={post.title}
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </>
          )}

          <span className="absolute left-3.5 top-3.5 z-10 inline-flex items-center rounded-full border border-white/20 bg-[#061529]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7cc4fa]">
            {category}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          {dateLabel && (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2491e4]">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>{dateLabel}</span>
            </p>
          )}
          <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-[#061529] transition-colors group-hover:text-[#2491e4]">
            {post.title}
          </h3>
          {summary && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              {summary}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 truncate font-medium text-slate-600">
            <User className="h-3.5 w-3.5 shrink-0 text-[#2491e4]" />
            <span className="truncate">{author}</span>
          </span>

          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition-colors group-hover:border-[#2491e4] group-hover:bg-[#2491e4] group-hover:text-white"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function EditorialBlogSection({ blogs = [] }) {
  if (!blogs?.length) return null;

  const isSinglePost = blogs.length === 1;
  const gridColsClass =
    blogs.length === 2 ? "md:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div data-blog-section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionBadge>Hospitality Insights</SectionBadge>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#061529] sm:text-4xl">
            From the Editorial Desk
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Perspectives, growth notes, and community updates for hospitality
            professionals.
          </p>
        </div>
        <ActionButton href="/blog" variant="outline">
          All Articles
        </ActionButton>
      </div>

      {isSinglePost ? (
        <div className="mt-7">
          <BlogPostCard post={blogs[0]} featured />
        </div>
      ) : (
        <div className={`mt-7 grid gap-6 ${gridColsClass}`}>
          {blogs.map((post) => (
            <BlogPostCard key={post._id || post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
