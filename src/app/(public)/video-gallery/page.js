import { SectionBadge } from "@/components/public/SectionUi";
import { getVideosList } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Video Gallery",
  description: "Watch Happy Hotelier Club keynote sessions, interviews, and hospitality showcase reels.",
};

export default async function VideoGalleryPage() {
  const videos = await getVideosList();

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <SectionBadge>Video Highlights</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Video Gallery
        </h1>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center text-muted-foreground">
          No videos published yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <div
              key={v._id}
              className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs"
            >
              <div className="aspect-video bg-black">
                {v.youtubeId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                    title={v.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-white/60">
                    Video unavailable
                  </div>
                )}
              </div>
              <div className="p-5">
                <h2 className="font-serif text-xl font-bold text-foreground">
                  {v.title}
                </h2>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
