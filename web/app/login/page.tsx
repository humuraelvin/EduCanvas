"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, GraduationCap, LockKeyhole, Mail, Users } from "lucide-react";
import { DemoNote, Logo } from "@/components/ui";
import { store, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cx } from "@/lib/utils";

const roles: Array<{ role: Role; label: string; icon: typeof GraduationCap; who: string; email: string }> = [
  { role: "STUDENT", label: "Student", icon: GraduationCap, who: "Elvin Humura · Year 2", email: "elvin.humura@rca.ac.rw" },
  { role: "INSTRUCTOR", label: "Instructor", icon: Users, who: "Jean Bosco Nsengimana", email: "jb.nsengimana@rca.ac.rw" },
];

function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { session, data, ready } = useStore();
  const initial: Role = params.get("role") === "instructor" ? "INSTRUCTOR" : "STUDENT";
  const [role, setRole] = useState<Role>(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ready || !session) return;
    const u = data.users.find((x) => x.id === session.userId);
    if (u) router.replace(u.role === "INSTRUCTOR" ? "/instructor" : "/student");
  }, [ready, session, data.users, router]);

  function go(asRole: Role, mail?: string) {
    setBusy(true);
    const u = store.login(asRole, mail);
    router.push(u.role === "INSTRUCTOR" ? "/instructor" : "/student");
  }
  function onSubmit(e: FormEvent) {
    e.preventDefault();
    go(role, email);
  }

  const current = roles.find((r) => r.role === role)!;

  return (
    <div className="card w-full max-w-md p-7 sm:p-8">
      <p className="eyebrow">Sign in</p>
      <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-ink-2">Pick a role. Any email and password will do in demo mode.</p>

      <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-paper-2 p-1" role="tablist" aria-label="Role">
        {roles.map((r) => (
          <button
            key={r.role}
            type="button"
            role="tab"
            aria-selected={role === r.role}
            onClick={() => setRole(r.role)}
            className={cx(
              "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
              role === r.role ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-ink-2 hover:text-ink",
            )}
          >
            <r.icon className="h-4 w-4" />
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input id="email" type="email" className="input with-icon" placeholder={current.email} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input id="password" type="password" className="input with-icon" placeholder="Anything works here" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
        </div>
        <button type="submit" className="btn btn-primary w-full py-3" disabled={busy}>
          Sign in as {current.label.toLowerCase()}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="relative my-5 text-center">
        <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <span className="relative bg-white px-3 text-xs font-medium text-ink-3">or</span>
      </div>
      <button type="button" onClick={() => go(role)} className="btn btn-ghost w-full py-3" disabled={busy}>
        <current.icon className="h-4 w-4" />
        Continue as {current.who}
      </button>
      <p className="mt-5 text-center text-xs text-ink-3">
        Forgot password and registration exist in the original Java system; the demo skips them.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grain flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Link href="/" className="text-sm font-medium text-ink-2 hover:text-ink">
          Back to home
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-5 pb-16">
        <Suspense fallback={<div className="skeleton h-[480px] w-full max-w-md" />}>
          <LoginForm />
        </Suspense>
        <DemoNote />
      </main>
    </div>
  );
}
