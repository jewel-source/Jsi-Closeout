export type CatalogStatus = "in-stock" | "sold";
export type QtySort = "qty-asc" | "qty-desc";

export const QTY_RANGES = [
  { value: "1-9", label: "1 – 9", min: 1, max: 9 },
  { value: "10-19", label: "10 – 19", min: 10, max: 19 },
  { value: "20-49", label: "20 – 49", min: 20, max: 49 },
  { value: "50-99", label: "50 – 99", min: 50, max: 99 },
  { value: "100+", label: "100 +", min: 100, max: Infinity },
] as const;

/** A query param may be absent, a single string, or repeated (array). */
export function toList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).filter(Boolean);
}

export function parseQtyRanges(value: string | string[] | undefined) {
  const wanted = toList(value);
  return QTY_RANGES.filter((range) => wanted.includes(range.value));
}

export const PHOTO_RANGES = [
  { value: "0", label: "No photos", min: 0, max: 0 },
  { value: "1", label: "1 photo", min: 1, max: 1 },
  { value: "2", label: "2 photos", min: 2, max: 2 },
  { value: "3", label: "3 photos", min: 3, max: 3 },
  { value: "4+", label: "4+ photos", min: 4, max: Infinity },
] as const;

export function parsePhotoRanges(value: string | string[] | undefined) {
  const wanted = toList(value);
  return PHOTO_RANGES.filter((range) => wanted.includes(range.value));
}

export const PRICE_RANGES = [
  { value: "0-100", label: "Under $100", min: 0, max: 100 },
  { value: "100-300", label: "$100 – $300", min: 100, max: 300 },
  { value: "300-500", label: "$300 – $500", min: 300, max: 500 },
  { value: "500-1000", label: "$500 – $1,000", min: 500, max: 1000 },
  { value: "1000-2500", label: "$1,000 – $2,500", min: 1000, max: 2500 },
  { value: "2500+", label: "$2,500 +", min: 2500, max: Infinity },
] as const;

export function parsePriceRanges(value: string | string[] | undefined) {
  const wanted = toList(value);
  return PRICE_RANGES.filter((range) => wanted.includes(range.value));
}

/** Lower bound inclusive, upper bound exclusive, so adjacent price ranges never overlap. */
export function inPriceRanges(
  price: number | undefined,
  ranges: readonly { min: number; max: number }[],
): boolean {
  if (ranges.length === 0) return true;
  return price !== undefined && ranges.some((r) => price >= r.min && price < r.max);
}

export function inQtyRanges(
  qty: number | undefined,
  ranges: readonly { min: number; max: number }[],
): boolean {
  if (ranges.length === 0) return true;
  return qty !== undefined && ranges.some((r) => qty >= r.min && qty <= r.max);
}

/** Add the value if absent, remove it if present. */
export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function parseQtySort(value: string | undefined): QtySort {
  return value === "qty-desc" ? "qty-desc" : "qty-asc";
}

export interface CatalogQuery {
  status?: CatalogStatus;
  metal?: string[];
  category?: string[];
  qty?: string[];
  price?: string[];
  photos?: string[];
  q?: string;
  sort?: string;
  page?: number;
}

export function buildCatalogHref({
  status,
  metal,
  category,
  qty,
  price,
  photos,
  q,
  sort,
  page,
}: CatalogQuery): string {
  const params = new URLSearchParams();
  if (status === "sold") params.set("status", "sold");
  metal?.forEach((v) => params.append("metal", v));
  category?.forEach((v) => params.append("category", v));
  if (status !== "sold") {
    qty?.forEach((v) => params.append("qty", v));
    price?.forEach((v) => params.append("price", v));
  }
  photos?.forEach((v) => params.append("photos", v));
  if (q) params.set("q", q);
  if (sort === "qty-desc" && status !== "sold") params.set("sort", "qty-desc");
  if (page && page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}
