export type RevenuePoint = {
  month: string;
  revenue: number;
  expenses: number;
};

export type ExpenseCategory = {
  name: string;
  value: number;
};

export type Holding = {
  symbol: string;
  allocation: number;
  value: number;
  changePct: number;
};

export type Transaction = {
  id: string;
  title: string;
  category: "Income" | "Expense" | "Investment";
  amount: number;
  date: string;
  status: "Completed" | "Pending" | "Failed";
};

export type BudgetItem = {
  category: string;
  limit: number;
  spent: number;
};

export type FinancialGoal = {
  id: string;
  title: string;
  target: number;
  current: number;
  dueDate: string;
};

export type Invoice = {
  id: string;
  client: string;
  amount: number;
  dueDate: string;
  status: "Paid" | "Due" | "Overdue";
};

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  billingCycle: "Monthly" | "Yearly";
  nextCharge: string;
};

export type CurrencyRate = {
  code: string;
  value: number;
  trend: number;
};

export type DashboardData = {
  revenueSeries: RevenuePoint[];
  expenseCategories: ExpenseCategory[];
  portfolio: Holding[];
  transactions: Transaction[];
  budgets: BudgetItem[];
  goals: FinancialGoal[];
  invoices: Invoice[];
  subscriptions: Subscription[];
  currencies: CurrencyRate[];
};
