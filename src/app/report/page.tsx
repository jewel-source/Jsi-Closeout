import Image from "next/image";
import Link from "next/link";
import {
  REPORT_MIN_PHOTOS,
  REPORT_MIN_PRICE,
  REPORT_QTY,
  getReportItems,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Report – Single-piece, multi-photo, over $300" };

export default function ReportPage() {
  const items = getReportItems();
  const total = items.reduce((sum, item) => sum + (item.price ?? 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--color-footer)]">
        Stock Report
      </h1>
      <p className="mt-2 text-sm text-[var(--foreground)]/65">
        In-stock pieces with {REPORT_MIN_PHOTOS}+ photos, priced over {formatPrice(REPORT_MIN_PRICE)},
        and quantity of {REPORT_QTY}.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <span className="text-sm">
          <strong>{items.length}</strong> {items.length === 1 ? "piece" : "pieces"} · total value{" "}
          <strong>{formatPrice(total)}</strong>
        </span>
        <a
          href="/report/csv"
          className="inline-flex h-10 items-center rounded-full bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-dark)]"
        >
          Download CSV
        </a>
        <Link href="/" className="text-sm text-[var(--color-accent-dark)] hover:underline">
          ← Back to catalog
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--color-accent)]/15 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--color-tint)] text-xs uppercase tracking-wider text-[var(--color-footer)]">
            <tr>
              <th className="px-3 py-3">Photo</th>
              <th className="px-3 py-3">Style #</th>
              <th className="px-3 py-3">Description</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Metal</th>
              <th className="px-3 py-3 text-right">Photos</th>
              <th className="px-3 py-3 text-right">Qty</th>
              <th className="px-3 py-3 text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-[var(--color-accent)]/10">
                <td className="px-3 py-2">
                  <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-[var(--color-tint)]">
                    <Image
                      src={item.photos[0].url}
                      alt={item.photos[0].alt ?? item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-3 py-2 font-medium">
                  <Link href={`/jewelry/${item.id}`} className="text-[var(--color-accent-dark)] hover:underline">
                    {item.styleNumber}
                  </Link>
                </td>
                <td className="px-3 py-2 text-[var(--foreground)]/75">{item.description}</td>
                <td className="px-3 py-2">{item.category}</td>
                <td className="px-3 py-2">{item.metal ?? "—"}</td>
                <td className="px-3 py-2 text-right">{item.photos.length}</td>
                <td className="px-3 py-2 text-right">{item.quantityAvailable}</td>
                <td className="px-3 py-2 text-right font-medium">{formatPrice(item.price)}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-[var(--foreground)]/60">
                  No pieces match this report.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
