"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function GalleryClient() {
  const [photos, setPhotos] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [albumFilter, setAlbumFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "24",
      });
      if (albumFilter !== "all") qs.set("album", albumFilter);
      const res = await fetch(`/api/public/gallery?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPhotos(data.photos || []);
        setAlbums(data.albums || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      }
    } finally {
      setLoading(false);
    }
  }, [page, albumFilter]);

  useEffect(() => {
    const t = setTimeout(loadGallery, 120);
    return () => clearTimeout(t);
  }, [loadGallery]);

  return (
    <div className="space-y-8">
      {albums.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={albumFilter === "all" ? "default" : "outline"}
            onClick={() => {
              setPage(1);
              setAlbumFilter("all");
            }}
          >
            All Photos
          </Button>
          {albums.map((alb) => (
            <Button
              key={alb._id}
              size="sm"
              variant={albumFilter === alb.title ? "default" : "outline"}
              onClick={() => {
                setPage(1);
                setAlbumFilter(alb.title);
              }}
            >
              {alb.title}
            </Button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/50"
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center text-muted-foreground">
          No photos available in this album yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <button
              type="button"
              key={photo._id}
              onClick={() => setLightbox(photo)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.image}
                alt={photo.title || photo.albumName || "HHC Gallery"}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {(photo.title || photo.albumName) && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 text-left text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="font-semibold truncate">
                    {photo.title || photo.albumName}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="px-3 py-1.5 text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Dialog
        open={Boolean(lightbox)}
        onOpenChange={(open) => !open && setLightbox(null)}
      >
        <DialogContent className="max-w-4xl border-0 bg-transparent p-2 shadow-none">
          {lightbox && (
            <div className="overflow-hidden rounded-2xl bg-card p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.image}
                alt={lightbox.title || "Photo"}
                className="max-h-[75vh] w-full rounded-xl object-contain"
              />
              {(lightbox.title || lightbox.albumName) && (
                <p className="mt-2 px-1 text-sm font-semibold text-foreground">
                  {lightbox.title || lightbox.albumName}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
