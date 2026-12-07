import Link from "next/link";
import { BlogPostCard } from "@/components/public/EditorialBlogSection";
import { SectionBadge } from "@/components/public/SectionUi";
import { getBlogsList } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editorial Blog",
  description: "Hospitality insights, leadership articles, hotel operations trends, and HHC news.",
};

export default async function BlogIndexPage({ searchParams }) {
  const params = await searchParams;
  const category = params?.category || "";
  const tag = params?.tag || "";
  const posts = await getBlogsList({ category, tag });

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <SectionBadge>Hospitality Journal</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          HHC Editorial Blog
        </h1>
        {(category || tag) && (
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Filtered by: <strong>{category || tag}</strong>
            </span>
            <Link href="/blog" className="text-primary underline">
              Clear filter
            </Link>
          </div>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center text-muted-foreground">
          No published blog posts match this filter yet.
        </div>
      ) : posts.length === 1 ? (
        <BlogPostCard post={posts[0]} featured />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
