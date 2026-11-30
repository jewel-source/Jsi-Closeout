import Link from "next/link";
import type { CatalogStatus } from "@/lib/catalogUrl";

/** Plain GET form: submitting reloads "/" with ?q=… and keeps the other filters. */
export default function SearchBar({
  query,
  status,
  metal,
  category,
  qty,
  price,
  photos,
  sort,
  clearHref,
}: {
  query?: string;
  status: CatalogStatus;
  metal?: string[];
  category?: string[];
  qty?: string[];
  price?: string[];
  photos?: string[];
  sort?: string;
  clearHref: string;
}) {
  const hidden: [string, string][] = [
    ...(status === "sold" ? [["status", "sold"] as [string, string]] : []),
    ...(metal ?? []).map((v) => ["metal", v] as [string, string]),
    ...(category ?? []).map((v) => ["category", v] as [string, string]),
    ...(qty ?? []).map((v) => ["qty", v] as [string, string]),
    ...(price ?? []).map((v) => ["price", v] as [string, string]),
    ...(photos ?? []).map((v) => ["photos", v] as [string, string]),
    ...(sort === "qty-desc" ? [["sort", sort] as [string, string]] : []),
  ];
  return (
    <form action="/" method="get" role="search" className="relative w-full sm:max-w-md">
      {hidden.map(([name, value]) => (
        <input key={`${name}:${value}`} type="hidden" name={name} value={value} />
      ))}
      <input
        type="search"
        name="q"
        defaultValue={query}
        placeholder="Search by style number…"
        aria-label="Search by style number"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-[var(--color-accent)]/25 bg-white pl-4 pr-24 text-sm outline-none focus:border-[var(--color-accent)]"
      />
      {query && (
        <Link
          href={clearHref}
          className="absolute right-[4.5rem] top-1/2 -translate-y-1/2 text-xs text-[var(--foreground)]/55 hover:text-[var(--color-accent-dark)]"
        >
          Clear
        </Link>
      )}
      <button
        type="submit"
        className="absolute right-1 top-1 h-9 rounded-full bg-[var(--color-accent)] px-4 text-sm font-medium text-white"
      >
        Search
      </button>
    </form>
  );
}
