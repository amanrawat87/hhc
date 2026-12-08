"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Check,
  ChevronDown,
  Loader2,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DEFAULT_CLASSIFICATIONS = [
  "HR",
  "FNB",
  "Operations",
  "Marketing",
  "Founder",
  "Chef",
  "Consultant",
  "Purchase",
  "Engineering",
  "GM",
  "VP",
  "House Keeping",
  "Hotel",
  "Restaurant",
  "Cloud Kitchen",
  "Resort",
  "QSR",
];

const DEFAULT_PROPERTY_TYPES = [
  "5 Star Hotel",
  "4 Star Hotel",
  "3 Star Hotel",
  "Restaurant",
  "Cloud Kitchen",
  "Resort",
  "QSR",
  "Cart",
];

const DEFAULT_ZONES = [
  "HHC Delhi East",
  "HHC Delhi West",
  "HHC Delhi North",
  "HHC Delhi South",
  "HHC Gurgaon",
  "HHC Gzd & Noida",
];

function mergeUniqueOptions(defaults, facetValues) {
  return Array.from(new Set([...defaults, ...(facetValues || [])].filter(Boolean)));
}

function MemberFilterPill({
  name,
  label,
  value,
  options,
  defaultValue = "all",
  onChange,
}) {
  const activeOption = options.find((opt) => opt.value === value) || options[0];
  const isCustomActive = value !== defaultValue;

  return (
    <div
      data-member-filter-pill={name}
      className="flex h-12 w-full items-center justify-between gap-2.5 rounded-full border border-border bg-white px-4 py-1.5 text-[#081b33] shadow-2xs transition-colors hover:border-primary/45 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
    >
      <span className="shrink-0 whitespace-nowrap text-[13px] font-medium text-slate-600">
        {label}
      </span>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            name={name}
            data-filter-trigger={name}
            aria-label={label}
            className={`group/trg flex h-8 min-w-[126px] max-w-[172px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-full border px-3 text-[12.5px] font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-primary/15 ${
              isCustomActive
                ? "border-primary/40 bg-secondary/75 text-primary"
                : "border-slate-200 bg-slate-50/90 text-[#081b33] hover:border-slate-300 hover:bg-white data-[state=open]:border-primary data-[state=open]:bg-white data-[state=open]:ring-2 data-[state=open]:ring-primary/15"
            }`}
          >
            <span className="truncate">{activeOption?.label}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-200 group-data-[state=open]/trg:rotate-180 group-data-[state=open]/trg:text-primary" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          data-filter-menu={name}
          className="w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 backdrop-blur-xl shadow-[0_18px_42px_-12px_rgba(8,27,51,0.18)]"
        >
          <div className="max-h-64 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-0 [&::-webkit-scrollbar-thumb]:[background-image:none] [&::-webkit-scrollbar-thumb]:bg-slate-300/90 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <DropdownMenuItem
                  key={opt.value}
                  data-filter-option={opt.value}
                  onSelect={() => onChange(opt.value)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition-colors ${
                    isSelected
                      ? "bg-[#edf5ff] font-semibold text-[#1172e0] focus:bg-[#e3f0ff] focus:text-[#1172e0]"
                      : "font-medium text-slate-700 hover:bg-slate-100/90 focus:bg-[#f1f6fc] focus:text-[#1172e0]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#1172e0]" />}
                </DropdownMenuItem>
              );
            })}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function decodeEntities(text) {
  return String(text || "")
    .replace(/&amp;/gi, "&")
    .replace(/&nbsp;/gi, " ")
    .replace(/&rsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"');
}

function formatMemberRole(member) {
  const rawSub = decodeEntities(member?.subname || "").replace(/\t+/g, " ");
  const parts = rawSub
    .split(/<br\s*\/?>/i)
    .map((p) => p.trim())
    .filter(Boolean);

  const explicitDesig = decodeEntities(member?.designation || "").trim();
  const explicitCompany = decodeEntities(member?.company || "").trim();

  if (explicitDesig && parts.length > 0) {
    const joined = parts.join(" · ");
    const matchesSame = joined.toLowerCase() === explicitDesig.toLowerCase();
    return {
      primary: explicitDesig,
      secondary: matchesSame ? explicitCompany : joined,
    };
  }

  if (parts.length >= 2) {
    return {
      primary: parts[0],
      secondary: parts.slice(1).join(" · "),
    };
  }

  return {
    primary: explicitDesig || parts[0] || "HHC Hospitality Member",
    secondary: explicitCompany || "",
  };
}

const BATCH_SIZE = 8;

export default function MembersDirectoryClient({
  defaultCategory = "all",
  title = "Our Proud Members",
}) {
  const sentinelRef = useRef(null);
  const requestSeqRef = useRef(0);
  const fetchingNextRef = useRef(false);
  const [members, setMembers] = useState([]);
  const [facets, setFacets] = useState({
    classifications: [],
    propertyTypes: [],
    zones: [],
  });
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [classification, setClassification] = useState("all");
  const [alphaSort, setAlphaSort] = useState("atoz");
  const [propertyType, setPropertyType] = useState("all");
  const [zone, setZone] = useState("all");
  const [experienceSort, setExperienceSort] = useState("asc");
  const [sortBy, setSortBy] = useState("alpha");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const hasMore = page < (pagination.totalPages || 1);

  const loadMembers = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    const isAppend = page > 1;
    if (isAppend) {
      setLoadingMore(true);
    } else {
      setLoadingInitial(true);
    }

    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(BATCH_SIZE),
        alphaSort,
        experienceSort,
        sortBy,
      });
      if (defaultCategory !== "all") qs.set("category", defaultCategory);
      if (search.trim()) qs.set("search", search.trim());
      if (classification !== "all") qs.set("classification", classification);
      if (propertyType !== "all") qs.set("propertyType", propertyType);
      if (zone !== "all") qs.set("zone", zone);

      const res = await fetch(`/api/public/members?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (seq !== requestSeqRef.current) return;

      if (res.ok) {
        const nextItems = data.items || [];
        setMembers((prev) => {
          if (!isAppend) return nextItems;
          const seen = new Set(prev.map((item) => String(item._id || item.name)));
          const merged = [...prev];
          for (const item of nextItems) {
            const key = String(item._id || item.name);
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(item);
            }
          }
          return merged;
        });
        setFacets(
          data.facets || { classifications: [], propertyTypes: [], zones: [] }
        );
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      }
    } finally {
      if (seq === requestSeqRef.current) {
        fetchingNextRef.current = false;
        setLoadingInitial(false);
        setLoadingMore(false);
      }
    }
  }, [
    defaultCategory,
    search,
    classification,
    alphaSort,
    propertyType,
    zone,
    experienceSort,
    sortBy,
    page,
  ]);

  useEffect(() => {
    const delay = page > 1 ? 0 : 150;
    const t = setTimeout(loadMembers, delay);
    return () => clearTimeout(t);
  }, [loadMembers, page]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loadingInitial || loadingMore) return undefined;
    if (typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !fetchingNextRef.current) {
          fetchingNextRef.current = true;
          setPage((p) => p + 1);
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadingInitial, loadingMore, members.length]);

  const applyFilterChange = (updater) => {
    requestSeqRef.current += 1;
    fetchingNextRef.current = false;
    setPage(1);
    updater();
  };

  const resetFilters = () => {
    applyFilterChange(() => {
      setSearch("");
      setClassification("all");
      setAlphaSort("atoz");
      setPropertyType("all");
      setZone("all");
      setExperienceSort("asc");
      setSortBy("alpha");
    });
  };

  const classificationOptions = mergeUniqueOptions(
    DEFAULT_CLASSIFICATIONS,
    facets.classifications
  );
  const propertyTypeOptions = mergeUniqueOptions(
    DEFAULT_PROPERTY_TYPES,
    facets.propertyTypes
  );
  const zoneOptions = mergeUniqueOptions(DEFAULT_ZONES, facets.zones);
  const hasActiveFilter = Boolean(
    search ||
      classification !== "all" ||
      propertyType !== "all" ||
      zone !== "all" ||
      alphaSort !== "atoz" ||
      experienceSort !== "asc" ||
      sortBy !== "alpha"
  );

  return (
    <div data-members-directory className="space-y-8">
      <div
        data-member-filters
        className="space-y-4 rounded-3xl border border-border bg-slate-100/75 p-5 shadow-xs sm:p-6"
      >
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <MemberFilterPill
            name="classification"
            label="Sort by Classification :"
            value={classification}
            options={[
              { label: "Select One", value: "all" },
              ...classificationOptions.map((c) => ({ label: c, value: c })),
            ]}
            onChange={(val) => applyFilterChange(() => setClassification(val))}
          />

          <MemberFilterPill
            name="alphabetically"
            label="Sort Alphabetically :"
            value={alphaSort}
            defaultValue="atoz"
            options={[
              { label: "A to Z", value: "atoz" },
              { label: "Z to A", value: "ztoa" },
            ]}
            onChange={(val) =>
              applyFilterChange(() => {
                setSortBy("alpha");
                setAlphaSort(val);
              })
            }
          />

          <MemberFilterPill
            name="propertyType"
            label="Sort by Property type :"
            value={propertyType}
            options={[
              { label: "Select One", value: "all" },
              ...propertyTypeOptions.map((p) => ({ label: p, value: p })),
            ]}
            onChange={(val) => applyFilterChange(() => setPropertyType(val))}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <div className="w-full sm:w-[calc(50%-0.45rem)] lg:w-[32%]">
            <MemberFilterPill
              name="zone"
              label="Sort by Zone :"
              value={zone}
              options={[
                { label: "Select One", value: "all" },
                ...zoneOptions.map((z) => ({ label: z, value: z })),
              ]}
              onChange={(val) => applyFilterChange(() => setZone(val))}
            />
          </div>

          <div className="w-full sm:w-[calc(50%-0.45rem)] lg:w-[32%]">
            <MemberFilterPill
              name="experience"
              label="Sort by Experience(in years):"
              value={experienceSort}
              defaultValue="asc"
              options={[
                { label: "Ascending", value: "asc" },
                { label: "Descending", value: "desc" },
              ]}
              onChange={(val) =>
                applyFilterChange(() => {
                  setSortBy("experience");
                  setExperienceSort(val);
                })
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={`Search ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) =>
                applyFilterChange(() => setSearch(e.target.value))
              }
              className="h-10 rounded-full bg-white pl-9"
            />
          </div>

          {hasActiveFilter && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-3.5 w-3.5" /> Reset Filters
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span data-members-count-label className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4 text-primary" />
          Showing{" "}
          <strong className="text-foreground">{members.length}</strong> of{" "}
          <strong className="text-foreground">{pagination.total}</strong>{" "}
          verified member(s)
        </span>
      </div>

      {loadingInitial ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="h-[388px] animate-pulse rounded-[24px] border border-[#cce4fa] bg-muted/40"
            />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center">
          <p className="font-serif text-2xl font-semibold text-foreground">
            No matching members found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or filter selections.
          </p>
          <Button variant="outline" onClick={resetFilters} className="mt-4">
            Reset Directory Filters
          </Button>
        </div>
      ) : (
        <div
          data-members-card-grid
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {members.map((m) => {
            const role = formatMemberRole(m);
            return (
              <article
                key={m._id}
                data-member-card
                className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-[#cde3fa] bg-white text-left shadow-[0_14px_34px_-16px_rgba(21,131,226,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2491e4]/60 hover:shadow-[0_22px_46px_-16px_rgba(21,131,226,0.34)]"
              >
                {/* Top Portrait Stage (Blue Wave Background Framing — No Star Badge) */}
                <div className="relative h-[268px] w-full shrink-0 overflow-hidden bg-gradient-to-b from-[#f3f8ff] via-[#e7f2ff] to-[#d6e9ff]">
                  {m.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.image}
                        alt={m.name}
                        className="h-full w-full object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#9bb9db]">
                      <User className="h-24 w-24 stroke-[1.35]" />
                    </div>
                  )}

                  {/* Decorative Blue Wave Corners Matching Reference Card */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 400 120"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full"
                  >
                    <path
                      d="M0 120 L0 64 Q58 92 126 120 Z"
                      fill="#b8dcfe"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M400 120 L400 22 Q335 72 280 120 Z"
                      fill="#72b9fa"
                      fillOpacity="0.65"
                    />
                    <path
                      d="M400 120 L400 54 Q358 94 304 120 Z"
                      fill="#0b77e3"
                      fillOpacity="0.88"
                    />
                  </svg>
                </div>

                {/* Bottom White Info Panel overlapping slightly with clean border */}
                <div className="relative z-10 -mt-4 flex flex-1 flex-col justify-between overflow-hidden rounded-t-[20px] border-t border-[#e2effd] bg-white px-5 pb-5 pt-4">
                  <div>
                    <div className="relative border-b border-[#d9ebfd] pb-2.5">
                      <p className="text-[15px] leading-snug">
                        <span className="font-bold text-[#1583e2]">Name : </span>
                        <span className="font-extrabold text-[#081b33] transition-colors group-hover:text-[#1172e0]">
                          {m.name}
                        </span>
                      </p>
                      <span
                        aria-hidden="true"
                        className="mt-1.5 block h-[2px] w-20 rounded-full bg-gradient-to-r from-[#2491e4] to-transparent"
                      />
                    </div>

                    <div className="mt-3.5 flex items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8f2fd] text-[#1583e2] ring-1 ring-[#cce3fc]">
                        <Briefcase className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 pr-3">
                        <p className="text-[13.5px] leading-snug">
                          <span className="font-bold text-[#1583e2]">
                            Designation :{" "}
                          </span>
                          <span className="font-bold text-[#081b33]">
                            {role.primary}
                          </span>
                        </p>
                        {role.secondary && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {role.secondary}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Subtle bottom-right blue ribbon curve matching reference card */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 110 44"
                    className="pointer-events-none absolute bottom-0 right-0 h-8 w-20"
                  >
                    <path
                      d="M110 44 L110 10 Q66 32 18 44 Z"
                      fill="#7bc0fb"
                      fillOpacity="0.45"
                    />
                    <path
                      d="M110 44 L110 22 Q78 36 40 44 Z"
                      fill="#127ee3"
                      fillOpacity="0.88"
                    />
                  </svg>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Infinite Scroll Sentinel & Batch Loading Indicator */}
      {!loadingInitial && members.length > 0 && (
        <div
          ref={sentinelRef}
          data-members-infinite-sentinel
          className="flex flex-col items-center justify-center gap-3 pt-2"
        >
          {loadingMore && (
            <div className="w-full space-y-5">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-[388px] animate-pulse rounded-[24px] border border-[#cce4fa] bg-muted/40"
                  />
                ))}
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Loading more verified members...</span>
              </div>
            </div>
          )}

          {hasMore && !loadingMore && (
            <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary/70" />
              <span>Scroll down to load more members</span>
            </div>
          )}

          {!hasMore && (
            <p
              data-members-all-loaded
              className="rounded-full border border-border/80 bg-slate-50 px-4 py-1.5 text-xs font-medium text-muted-foreground"
            >
              Showing all {members.length} verified member(s)
            </p>
          )}
        </div>
      )}
    </div>
  );
}
