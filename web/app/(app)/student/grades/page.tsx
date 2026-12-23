"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Chip, EmptyState, PageHeader, Stat } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { assignmentsForCourses, courseById, coursesForUser, fmtDate, HUE_CLASS, HUE_HEX, letter, pct, submissionFor, userById } from "@/lib/utils";

export default function GradesPage() {
  const { user, data } = useCurrentUser();
  if (!user) return null;

  const courses = coursesForUser(data, user);
  const assignments = assignmentsForCourses(data, courses);
  const graded = assignments
    .map((a) => ({ a, s: submissionFor(data, a.id, user.id), course: courseById(data, a.courseId)! }))
    .filter((r) => r.s?.grade !== undefined)
    .sort((x, y) => (y.s!.gradedAt ?? "").localeCompare(x.s!.gradedAt ?? ""));

  const earned = graded.reduce((n, r) => n + (r.s!.grade ?? 0), 0);
  const possible = graded.reduce((n, r) => n + r.a.maxPoints, 0);
  const avg = pct(earned, possible);
  const best = graded.reduce<{ p: number; title: string } | null>((b, r) => {
    const p = pct(r.s!.grade!, r.a.maxPoints);
    return !b || p > b.p ? { p, title: r.a.title } : b;
  }, null);

  const perCourse = courses
    .map((c) => {
      const rows = graded.filter((r) => r.a.courseId === c.id);
      const e = rows.reduce((n, r) => n + (r.s!.grade ?? 0), 0);
      const p = rows.reduce((n, r) => n + r.a.maxPoints, 0);
      return { code: c.code, title: c.title, percent: p ? pct(e, p) : null, hue: c.hue, count: rows.length };
    })
    .filter((c) => c.percent !== null);

  return (
    <>
      <PageHeader eyebrow="Grades & feedback" title="How the term is going" body="Every graded submission, with the instructor's written feedback." />

      {graded.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No grades yet"
          body="Once an instructor marks one of your submissions it will appear here with their feedback."
          action={
            <Link href="/student" className="btn btn-primary">
              See open assignments
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Overall" value={`${avg}%`} hint={`Letter ${letter(avg)} · ${earned} of ${possible} marks`} tone="accent" />
            <Stat label="Graded submissions" value={graded.length} hint={`Across ${perCourse.length} courses`} />
            <Stat label="Best result" value={best ? `${best.p}%` : "—"} hint={best?.title} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <div className="card p-5">
              <h2 className="font-serif text-lg font-semibold">Average by course</h2>
              <p className="text-xs text-ink-3">Percent of marks earned on graded work</p>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={perCourse} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#e6e0d3" />
                    <XAxis dataKey="code" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#7b847e" }} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#7b847e" }} />
                    <Tooltip
                      cursor={{ fill: "rgba(27,31,29,0.04)" }}
                      contentStyle={{ borderRadius: 12, border: "1px solid #ddd6c8", fontSize: 13 }}
                      formatter={(v) => [`${v}%`, "Average"]}
                      labelFormatter={(l) => perCourse.find((c) => c.code === l)?.title ?? String(l)}
                    />
                    <Bar dataKey="percent" radius={[6, 6, 0, 0]} fill="#1f6b4c" shape={(props: unknown) => {
                      const { x, y, width, height, payload } = props as { x: number; y: number; width: number; height: number; payload: { hue: keyof typeof HUE_HEX } };
                      return <rect x={x} y={y} width={width} height={height} rx={6} fill={HUE_HEX[payload.hue]} />;
                    }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              {graded.map(({ a, s, course }) => {
                const p = pct(s!.grade!, a.maxPoints);
                return (
                  <Link key={a.id} href={`/student/assignments/${a.id}`} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-pop">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Chip className={HUE_CLASS[course.hue]}>{course.code}</Chip>
                          <span className="text-xs text-ink-3">Due {fmtDate(a.deadline)}</span>
                        </div>
                        <p className="mt-1.5 font-serif text-lg font-semibold leading-snug">{a.title}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-serif text-2xl font-semibold leading-none">
                          {s!.grade}
                          <span className="text-sm text-ink-3"> / {a.maxPoints}</span>
                        </p>
                        <p className="mt-1 text-xs font-semibold text-pine-700">
                          {p}% · {letter(p)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 border-l-2 border-marigold-400 pl-3 text-sm leading-relaxed text-ink-2">{s!.feedback || "No written feedback."}</p>
                    <p className="mt-2 text-xs text-ink-3">{userById(data, a.createdBy)?.name}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
