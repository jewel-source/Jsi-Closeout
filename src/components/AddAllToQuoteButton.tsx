"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuoteCart } from "@/context/QuoteCartContext";
import type { QuoteRequestItem } from "@/lib/types";

type QuoteSeed = Omit<QuoteRequestItem, "quantity">;

/** Adds every piece matching the current filters (all pages) to the quote request. */
export default function AddAllToQuoteButton({ items }: { items: QuoteSeed[] }) {
  const { items: cart, addItems } = useQuoteCart();
  const [justAdded, setJustAdded] = useState<number | null>(null);

  const inCart = new Set(cart.map((i) => i.id));
  const remaining = items.filter((i) => !inCart.has(i.id)).length;
  const allAdded = remaining === 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={allAdded}
        onClick={() => setJustAdded(addItems(items))}
        className={`inline-flex h-11 items-center rounded-full px-5 text-sm font-medium transition-colors ${
          allAdded
            ? "cursor-default bg-[var(--color-accent)]/10 text-[var(--color-accent-dark)]"
            : "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dark)]"
        }`}
      >
        {allAdded
          ? `All ${items.length.toLocaleString()} in quote request`
          : remaining === items.length
            ? `Add all ${items.length.toLocaleString()} to quote request`
            : `Add remaining ${remaining.toLocaleString()} to quote request`}
      </button>
      {(justAdded !== null || allAdded) && (
        <span className="text-sm text-[var(--foreground)]/65" role="status">
          {justAdded ? `${justAdded.toLocaleString()} added. ` : ""}
          <Link href="/quote" className="font-medium text-[var(--color-accent-dark)] hover:underline">
            View quote request →
          </Link>
        </span>
      )}
    </div>
  );
}
