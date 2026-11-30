import { getReportItems } from "@/lib/catalog";

const csvCell = (value: string | number | undefined) => {
  const text = value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function GET() {
  const header = ["Style Number", "Description", "Category", "Metal", "Photos", "Qty", "Price"];
  const rows = getReportItems().map((item) => [
    item.styleNumber,
    item.description,
    item.category,
    item.metal,
    item.photos.length,
    item.quantityAvailable,
    item.price,
  ]);
  const body = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="stock-report.csv"',
    },
  });
}
