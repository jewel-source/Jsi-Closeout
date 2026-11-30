import { getCatalog, getCategories, getMetals } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import AddAllToQuoteButton from "@/components/AddAllToQuoteButton";
import SearchBar from "@/components/SearchBar";
import FilterBar from "@/components/FilterBar";
import Pagination from "@/components/Pagination";
import StatusTabs from "@/components/StatusTabs";
import {
  buildCatalogHref,
  inPriceRanges,
  inQtyRanges,
  parsePhotoRanges,
  parsePriceRanges,
  parseQtyRanges,
  toList,
  parseQtySort,
  type CatalogStatus,
} from "@/lib/catalogUrl";
import Link from "next/link";

const PAGE_SIZE = 24;

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const selectedMetals = toList(params.metal);
  const selectedCategories = toList(params.category);

  const qtyRanges = parseQtyRanges(params.qty);
  const photoRanges = parsePhotoRanges(params.photos);
  const priceRanges = parsePriceRanges(params.price);
  const searchQuery = typeof params.q === "string" ? params.q.trim() : "";
  const normalizedQuery = searchQuery.toLowerCase();
  const qtySort = parseQtySort(typeof params.sort === "string" ? params.sort : undefined);
  const status: CatalogStatus = params.status === "sold" ? "sold" : "in-stock";

  const catalog = getCatalog();
  const statusItems = catalog.filter((item) => Boolean(item.soldOut) === (status === "sold"));
  const metals = getMetals(statusItems);
  const categories = getCategories(statusItems);
  const matchesFilters = (item: (typeof catalog)[number]) =>
    (selectedMetals.length === 0 || (item.metal !== undefined && selectedMetals.includes(item.metal))) &&
    (selectedCategories.length === 0 || selectedCategories.includes(item.category));
  const matchesSearch = (item: (typeof catalog)[number]) =>
    !normalizedQuery || item.styleNumber.toLowerCase().includes(normalizedQuery);
  const inPrice = (item: (typeof catalog)[number]) => inPriceRanges(item.price, priceRanges);
  const inPhotos = (item: (typeof catalog)[number]) => inQtyRanges(item.photos.length, photoRanges);
  const inQtyRange = (item: (typeof catalog)[number]) =>
    inQtyRanges(item.quantityAvailable, qtyRanges);
  const items = statusItems.filter(
    (item) => matchesFilters(item) && matchesSearch(item) && inPhotos(item) &&
      (status === "sold" || (inQtyRange(item) && inPrice(item))),
  );
  if (status === "in-stock") {
    const direction = qtySort === "qty-desc" ? -1 : 1;
    items.sort(
      (a, b) =>
        direction * ((a.quantityAvailable ?? Infinity) - (b.quantityAvailable ?? Infinity)),
    );
  }
  const counts: Record<CatalogStatus, number> = {
    "in-stock": catalog.filter(
      (item) => !item.soldOut &&
        matchesFilters(item) &&
        matchesSearch(item) &&
        inPhotos(item) &&
        inQtyRange(item) &&
        inPrice(item),
    ).length,
    sold: catalog.filter((item) => item.soldOut && matchesFilters(item) && matchesSearch(item) && inPhotos(item)).length,
  };

  const hasActiveFilters =
    selectedMetals.length > 0 ||
    selectedCategories.length > 0 ||
    Boolean(searchQuery) ||
    photoRanges.length > 0 ||
    (status === "in-stock" && (qtyRanges.length > 0 || priceRanges.length > 0));

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const requestedPage = typeof params.page === "string" ? parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), totalPages)
    : 1;
  const pageItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <section className="hero-band">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-20">
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight mt-3 text-[var(--color-footer)]">
            Jewelry <span className="brand-gradient-text">Catalog</span>
          </h1>
          <p className="text-[var(--foreground)]/70 mt-4 max-w-2xl text-base sm:text-lg leading-relaxed">
            Browse our current inventory. Add pieces you&apos;re interested in and submit a
            quote request we&apos;ll get back to you with pricing and availability.
          </p>
          <p className="mt-6 text-sm text-[var(--foreground)]/55">
            {items.length.toLocaleString()} {items.length === 1 ? "piece" : "pieces"}
            {selectedMetals.length > 0 || selectedCategories.length > 0 || searchQuery || photoRanges.length > 0 || (status === "in-stock" && (qtyRanges.length > 0 || priceRanges.length > 0))
              ? " match your filters"
              : status === "sold"
                ? " available to order"
                : " in stock"}
            {totalPages > 1 ? ` · page ${page} of ${totalPages}` : ""}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <StatusTabs
              status={status}
              counts={counts}
              metal={selectedMetals}
              category={selectedCategories}
              photos={photoRanges.map((r) => r.value)}
              q={searchQuery}
            />
            <SearchBar
              query={searchQuery}
              status={status}
              metal={selectedMetals}
              category={selectedCategories}
              qty={status === "in-stock" ? qtyRanges.map((r) => r.value) : undefined}
              price={status === "in-stock" ? priceRanges.map((r) => r.value) : undefined}
              photos={photoRanges.map((r) => r.value)}
              sort={status === "in-stock" ? qtySort : undefined}
              clearHref={buildCatalogHref({
                status,
                metal: selectedMetals,
                category: selectedCategories,
                qty: qtyRanges.map((r) => r.value),
                price: priceRanges.map((r) => r.value),
                photos: photoRanges.map((r) => r.value),
                sort: qtySort,
              })}
            />
          </div>
          <FilterBar
            metals={metals}
            categories={categories}
            selectedMetals={selectedMetals}
            selectedCategories={selectedCategories}
            selectedQty={status === "in-stock" ? qtyRanges.map((r) => r.value) : []}
            selectedPrice={status === "in-stock" ? priceRanges.map((r) => r.value) : []}
            searchQuery={searchQuery}
            selectedPhotos={photoRanges.map((r) => r.value)}
            selectedSort={status === "in-stock" ? qtySort : undefined}
            status={status}
          />
        </div>

        <div className="mt-6 sm:mt-8">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--color-accent)]/25 bg-[var(--color-tint)] p-10 text-center">
              <p className="text-[var(--foreground)]/70">
                No {status === "sold" ? "available-to-order" : "in-stock"} pieces match these filters.
              </p>
              <Link
                href={buildCatalogHref({ status })}
                className="mt-3 inline-block text-sm font-medium text-[var(--color-accent-dark)] hover:underline"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              {hasActiveFilters && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-accent)]/15 bg-[var(--color-tint)] px-4 py-3">
                  <span className="text-sm text-[var(--foreground)]/75">
                    {items.length.toLocaleString()} {items.length === 1 ? "piece" : "pieces"} match your filters
                  </span>
                  <AddAllToQuoteButton
                    items={items.map(({ id, styleNumber, name }) => ({ id, styleNumber, name }))}
                  />
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {pageItems.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                metal={selectedMetals}
                category={selectedCategories}
                qty={status === "in-stock" ? qtyRanges.map((r) => r.value) : undefined}
                price={status === "in-stock" ? priceRanges.map((r) => r.value) : undefined}
                photos={photoRanges.map((r) => r.value)}
                q={searchQuery}
                sort={status === "in-stock" ? qtySort : undefined}
                status={status}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
