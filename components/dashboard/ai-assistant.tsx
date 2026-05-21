"use client";

import { useMemo, useState } from "react";
import { Bot, Lightbulb, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type AiAssistantProps = {
  entityId: string;
  contextInsights: string[];
  onJumpToSection: (section: string) => void;
};

type PromptItem = {
  id: string;
  prompt: string;
  answer: string;
  createdAt: string;
};

const QUICK_PROMPTS = [
  "How can we reduce burn rate in 90 days?",
  "Find likely overspending patterns",
  "Where should we rebalance portfolio risk?",
];

function generateReply(prompt: string, contextInsights: string[]) {
  const lower = prompt.toLowerCase();
  if (lower.includes("burn")) {
    return "Prioritize top two cost centers, enforce weekly variance checks, and freeze low-ROI subscriptions for one cycle.";
  }
  if (lower.includes("risk") || lower.includes("rebalance")) {
    return "Shift 3-5% from the highest allocation asset into defensive instruments and cap single-asset exposure at 20%.";
  }
  if (lower.includes("overspend") || lower.includes("expense")) {
    return "Flag any category above 85% budget utilization mid-cycle and route approval for discretionary spend above baseline.";
  }
  return contextInsights[0] ?? "Monitor trend variance weekly and pair forecasting with anomaly thresholds to avoid drift.";
}

export function AiAssistant({ entityId, contextInsights, onJumpToSection }: AiAssistantProps) {
  const storageKey = `finance-ai-history-${entityId}`;
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<PromptItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as PromptItem[]) : [];
  });

  const persist = (next: PromptItem[]) => {
    setHistory(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    }
  };

  const submitPrompt = (value: string) => {
    if (!value.trim()) {
      return;
    }

    const nextItem: PromptItem = {
      id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      prompt: value.trim(),
      answer: generateReply(value, contextInsights),
      createdAt: new Date().toISOString(),
    };
    const next = [nextItem, ...history].slice(0, 8);
    persist(next);
    setPrompt("");
  };

  const statusLine = useMemo(() => {
    return history.length
      ? `Last analysis: ${new Date(history[0].createdAt).toLocaleTimeString()}`
      : "No analysis yet";
  }, [history]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Finance Copilot</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
          <p className="flex items-center gap-2 font-medium">
            <Bot className="h-4 w-4 text-sky-500" />
            Copilot status
          </p>
          <p className="mt-1 text-xs text-slate-500">{statusLine}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => onJumpToSection("budgeting")}>
              Open Budgeting
            </Button>
            <Button size="sm" variant="outline" onClick={() => onJumpToSection("portfolio")}>
              Open Portfolio
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Ask for a strategic financial recommendation"
          />
          <Button onClick={() => submitPrompt(prompt)}>
            <Send className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item}
              onClick={() => submitPrompt(item)}
              className="rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Lightbulb className="mr-1 inline h-3.5 w-3.5" />
              {item}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
              Prompt history is empty. Ask the copilot to generate guidance.
            </div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Prompt</p>
                <p className="text-sm text-slate-700 dark:text-slate-200">{item.prompt}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Insight</p>
                <p className="text-sm text-slate-700 dark:text-slate-200">{item.answer}</p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
