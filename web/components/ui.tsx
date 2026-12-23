"use client";

import Link from "next/link";
import { BookOpenCheck, Database, Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx, initials, type DeadlineState, type SubmissionStatus } from "@/lib/utils";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cx("inline-flex items-center gap-2.5 font-serif text-lg font-semibold tracking-tight", light ? "text-white" : "text-ink", className)}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-pine-700 text-white">
        <BookOpenCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
      </span>
      EduCanvas
    </Link>
  );
}

export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-12 w-12 text-base" : "h-9 w-9 text-xs";
  return (
    <span className={cx("grid shrink-0 place-items-center rounded-full bg-pine-100 font-bold text-pine-800 ring-1 ring-pine-200", s, className)} aria-hidden>
      {initials(name)}
    </span>
  );
}

const STATUS_STYLES: Record<SubmissionStatus, string> = {
  graded: "bg-pine-100 text-pine-800 ring-pine-200",
  submitted: "bg-sky-100 text-sky-800 ring-sky-200",
  missing: "bg-clay-100 text-clay-800 ring-clay-200",
  open: "bg-paper-2 text-ink-2 ring-line",
};
const STATUS_LABEL: Record<SubmissionStatus, string> = {
  graded: "Graded",
  submitted: "Submitted",
  missing: "Missing",
  open: "Not submitted",
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", STATUS_STYLES[status])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {STATUS_LABEL[status]}
    </span>
  );
}

const DEADLINE_STYLES: Record<DeadlineState, string> = {
  overdue: "bg-clay-100 text-clay-800 ring-clay-200",
  "due-soon": "bg-marigold-100 text-marigold-800 ring-marigold-200",
  open: "bg-pine-50 text-pine-800 ring-pine-200",
};
export function DeadlineBadge({ state, label }: { state: DeadlineState; label: string }) {
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", DEADLINE_STYLES[state])}>{label}</span>;
}

export function Chip({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cx("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide ring-1", className)}>{children}</span>;
}

export function EmptyState({ icon: Icon = Inbox, title, body, action }: { icon?: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper-2/60 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-ink-3 ring-1 ring-line">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-serif text-lg font-semibold text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-2">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, body, actions }: { eyebrow?: string; title: string; body?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-[2rem]">{title}</h1>
        {body && <p className="mt-1.5 max-w-2xl text-sm text-ink-2">{body}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: string; tone?: "default" | "accent" | "warn" }) {
  return (
    <div className={cx("card p-4", tone === "accent" && "border-pine-200 bg-pine-50", tone === "warn" && "border-marigold-200 bg-marigold-100/60")}>
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">{label}</p>
      <p className="mt-1.5 font-serif text-3xl font-semibold leading-none text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-ink-2">{hint}</p>}
    </div>
  );
}

export function DemoNote({ className }: { className?: string }) {
  return (
    <p className={cx("inline-flex items-center gap-2 rounded-full bg-marigold-100 px-3 py-1 text-xs font-medium text-marigold-800 ring-1 ring-marigold-200", className)}>
      <Database className="h-3.5 w-3.5" />
      Demo mode: data is stored in your browser
    </p>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton", className)} aria-hidden />;
}

export function ProgressBar({ value, className, tone = "pine" }: { value: number; className?: string; tone?: "pine" | "marigold" | "clay" }) {
  const bar = tone === "pine" ? "bg-pine-600" : tone === "marigold" ? "bg-marigold-500" : "bg-clay-500";
  return (
    <div className={cx("h-2 w-full overflow-hidden rounded-full bg-paper-2", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("h-full rounded-full transition-[width] duration-500", bar)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
