"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string;
  delta: number;
  delay?: number;
};

export function StatCard({ label, value, delta, delay = 0 }: StatCardProps) {
  const positive = delta >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card>
        <CardHeader>
          <CardTitle>{label}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between gap-3">
            <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
            <p
              className={`flex items-center gap-1 text-sm font-medium ${
                positive ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {positive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
              {Math.abs(delta).toFixed(1)}%
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
