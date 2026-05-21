"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Columns3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Transaction } from "@/lib/types";
import { currency } from "@/lib/utils";

type SortField = "title" | "category" | "amount" | "date" | "status";

type TransactionsTableProps = {
  rows: Transaction[];
  page: number;
  onPageChange: (page: number) => void;
};

const PAGE_SIZE = 6;

function SortHeader({
  label,
  field,
  active,
  direction,
  onClick,
}: {
  label: string;
  field: SortField;
  active: SortField;
  direction: "asc" | "desc";
  onClick: (field: SortField) => void;
}) {
  const isActive = active === field;

  return (
    <button
      onClick={() => onClick(field)}
      className="inline-flex items-center gap-1 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
    >
      {label}
      {isActive ? (
        direction === "asc" ? (
          <ArrowUp className="h-3.5 w-3.5" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5" />
        )
      ) : null}
    </button>
  );
}

export function TransactionsTable({ rows, page, onPageChange }: TransactionsTableProps) {
  const [sortBy, setSortBy] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [showColumns, setShowColumns] = useState({
    category: true,
    amount: true,
    date: true,
    status: true,
  });

  const sortedRows = useMemo(() => {
    const next = [...rows];
    next.sort((a, b) => {
      let aValue: string | number = "";
      let bValue: string | number = "";

      switch (sortBy) {
        case "title":
          aValue = a.title;
          bValue = b.title;
          break;
        case "category":
          aValue = a.category;
          bValue = b.category;
          break;
        case "amount":
          aValue = a.amount;
          bValue = b.amount;
          break;
        case "date":
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
          break;
        case "status":
          aValue = a.status;
          bValue = b.status;
          break;
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return next;
  }, [rows, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const boundedPage = Math.min(totalPages, Math.max(1, page));
  const paginatedRows = sortedRows.slice((boundedPage - 1) * PAGE_SIZE, boundedPage * PAGE_SIZE);

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(field);
    setSortDirection("desc");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-2 dark:border-slate-800">
        <p className="text-xs uppercase tracking-wide text-slate-600 dark:text-slate-300">
          <Columns3 className="mr-1 inline h-3.5 w-3.5" />
          Columns
        </p>
        {Object.entries(showColumns).map(([key, value]) => (
          <Button
            key={key}
            size="sm"
            variant={value ? "default" : "outline"}
            onClick={() =>
              setShowColumns((prev) => ({
                ...prev,
                [key]: !prev[key as keyof typeof prev],
              }))
            }
          >
            {key}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/60">
            <tr>
              <th className="px-3 py-2 text-left">
                <SortHeader
                  label="Title"
                  field="title"
                  active={sortBy}
                  direction={sortDirection}
                  onClick={toggleSort}
                />
              </th>
              {showColumns.category ? (
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Category"
                    field="category"
                    active={sortBy}
                    direction={sortDirection}
                    onClick={toggleSort}
                  />
                </th>
              ) : null}
              {showColumns.amount ? (
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Amount"
                    field="amount"
                    active={sortBy}
                    direction={sortDirection}
                    onClick={toggleSort}
                  />
                </th>
              ) : null}
              {showColumns.date ? (
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Date"
                    field="date"
                    active={sortBy}
                    direction={sortDirection}
                    onClick={toggleSort}
                  />
                </th>
              ) : null}
              {showColumns.status ? (
                <th className="px-3 py-2 text-left">
                  <SortHeader
                    label="Status"
                    field="status"
                    active={sortBy}
                    direction={sortDirection}
                    onClick={toggleSort}
                  />
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((tx) => (
              <tr key={tx.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-3 py-2">
                  <p className="font-medium text-slate-800 dark:text-slate-100">{tx.title}</p>
                  <p className="text-xs text-slate-500">{tx.id}</p>
                </td>
                {showColumns.category ? <td className="px-3 py-2">{tx.category}</td> : null}
                {showColumns.amount ? <td className="px-3 py-2">{currency(tx.amount)}</td> : null}
                {showColumns.date ? <td className="px-3 py-2">{tx.date}</td> : null}
                {showColumns.status ? (
                  <td className="px-3 py-2">
                    <Badge
                      variant={
                        tx.status === "Completed"
                          ? "success"
                          : tx.status === "Pending"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {tx.status}
                    </Badge>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Showing {paginatedRows.length} of {sortedRows.length} rows
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.max(1, boundedPage - 1))}
            disabled={boundedPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Page {boundedPage} of {totalPages}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.min(totalPages, boundedPage + 1))}
            disabled={boundedPage >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
