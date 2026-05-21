import { Transaction } from "@/lib/types";

export function exportTransactionsCsv(transactions: Transaction[]) {
  const headers = ["ID", "Title", "Category", "Amount", "Date", "Status"];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.title,
    tx.category,
    tx.amount.toString(),
    tx.date,
    tx.status,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
    .join("\n");

  downloadBlob(csv, "transactions-report.csv", "text/csv;charset=utf-8;");
}

export function exportSummaryJson(payload: unknown) {
  const json = JSON.stringify(payload, null, 2);
  downloadBlob(json, "finance-summary.json", "application/json;charset=utf-8;");
}

function downloadBlob(content: string, fileName: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
