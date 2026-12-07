import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, User } from "lucide-react";
import BlogCommentSection from "@/components/public/BlogCommentSection";
import { getBlogBySlug } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getBlogBySlug(slug);
  if (!data?.post) return { title: "Article Not Found" };
  return {
    title: data.post.metaTitle || data.post.title,
    description: data.post.metaDescription || data.post.excerpt,
    keywords: data.post.metaKeyword || undefined,
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const data = await getBlogBySlug(slug);
  if (!data?.post) notFound();

  const { post, comments } = data;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    author: { "@type": "Person", name: post.authorName || "HHC Editorial" },
    datePublished: post.publishedDate || post.createdAt,
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-[60px] sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Blog
      </Link>

      <div className="rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-12">
        {post.category && (
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {post.category}
          </span>
        )}
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-primary" />{" "}
            {post.authorName || "HHC Editorial"}
          </span>
          {post.publishedDate && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-primary" />{" "}
              {post.publishedDate}
            </span>
          )}
        </div>

        {post.image && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image}
              alt={post.title}
              className="max-h-[440px] w-full object-cover"
            />
          </div>
        )}

        <div
          className="hhc-prose mt-8"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.tags?.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-6">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium hover:bg-secondary"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <BlogCommentSection
          slug={post.slug}
          initialComments={comments.map((c) => ({ ...c, _id: String(c._id) }))}
        />
      </div>
    </article>
  );
}
