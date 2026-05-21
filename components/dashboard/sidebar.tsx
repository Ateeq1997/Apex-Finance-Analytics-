import { Bot, ChartNoAxesCombined, CircleDollarSign, CreditCard, Goal, Landmark, Receipt, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

type SidebarProps = {
  active: string;
  setActive: (value: string) => void;
};

const links = [
  { id: "overview", label: "Overview", icon: ChartNoAxesCombined },
  { id: "transactions", label: "Transactions", icon: CreditCard },
  { id: "budgeting", label: "Budgeting", icon: Wallet },
  { id: "portfolio", label: "Portfolio", icon: Landmark },
  { id: "invoices", label: "Invoices", icon: Receipt },
  { id: "goals", label: "Goals", icon: Goal },
  { id: "currency", label: "Currency", icon: CircleDollarSign },
  { id: "assistant", label: "AI Copilot", icon: Bot },
];

export function Sidebar({ active, setActive }: SidebarProps) {
  return (
    <aside className="sticky top-4 h-fit rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Finance OS</p>
      <nav className="flex flex-col gap-1">
        {links.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
              active === id
                ? "bg-sky-500 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
