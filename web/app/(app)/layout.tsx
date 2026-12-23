"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, BookOpen, ClipboardList, GraduationCap, LayoutDashboard, LogOut, Menu, RotateCcw, X } from "lucide-react";
import { Avatar, DemoNote, Logo, Skeleton } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { store } from "@/lib/store";
import { cx } from "@/lib/utils";

const NAV = {
  STUDENT: [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/grades", label: "Grades & feedback", icon: GraduationCap },
  ],
  INSTRUCTOR: [
    { href: "/instructor", label: "Assignments", icon: ClipboardList },
    { href: "/instructor/analytics", label: "Class analytics", icon: BarChart3 },
  ],
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const { ready, user } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  useEffect(() => {
    if (!user) return;
    const wrongArea = user.role === "STUDENT" ? pathname.startsWith("/instructor") : pathname.startsWith("/student");
    if (wrongArea) router.replace(user.role === "STUDENT" ? "/student" : "/instructor");
  }, [user, pathname, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (!ready || !user) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-8 h-10 w-80" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="mt-6 h-64" />
      </div>
    );
  }

  const nav = NAV[user.role];
  const isActive = (href: string) => (href === "/student" || href === "/instructor" ? pathname === href || pathname.startsWith(href + "/assignments") : pathname.startsWith(href));

  function logout() {
    store.logout();
    router.push("/login");
  }
  function reset() {
    if (confirm("Reset the demo data? Your submissions, grades and new assignments will be replaced by the seeded set.")) {
      store.resetDemo();
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pt-5">
        <Logo />
        <button type="button" className="rounded-lg p-1.5 text-ink-2 hover:bg-paper-2 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-6 px-3">
        <div className="flex items-center gap-3 rounded-xl bg-paper-2 p-3">
          <Avatar name={user.name} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-ink-3">
              {user.role === "STUDENT" ? "Student" : "Instructor"} · {user.group}
            </p>
          </div>
        </div>
      </div>
      <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Main">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cx(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              isActive(n.href) ? "bg-pine-700 text-white" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
            )}
            aria-current={isActive(n.href) ? "page" : undefined}
          >
            <n.icon className="h-4.5 w-4.5" />
            {n.label}
          </Link>
        ))}
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-paper-2 hover:text-ink">
          <BookOpen className="h-4.5 w-4.5" />
          About EduCanvas
        </Link>
      </nav>
      <div className="space-y-2 border-t border-line p-3">
        <button type="button" onClick={reset} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink-2 hover:bg-paper-2 hover:text-ink">
          <RotateCcw className="h-4 w-4" />
          Reset demo data
        </button>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink-2 hover:bg-paper-2 hover:text-ink">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-pop">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper/85 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg p-1.5 text-ink-2 hover:bg-paper-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <span className="lg:hidden">
              <Logo />
            </span>
          </div>
          <span className="hidden sm:block">
            <DemoNote />
          </span>
          <div className="flex items-center gap-2 sm:hidden">
            <Avatar name={user.name} size="sm" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
