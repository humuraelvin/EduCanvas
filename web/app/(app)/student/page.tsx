"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardList } from "lucide-react";
import { Chip, DeadlineBadge, EmptyState, PageHeader, ProgressBar, Stat, StatusBadge } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import {
  assignmentsForCourses,
  courseById,
  coursesForUser,
  cx,
  daysLeft,
  deadlineState,
  fmtDate,
  fmtRelative,
  HUE_CLASS,
  HUE_DOT,
  pct,
  submissionFor,
  submissionStatus,
  userById,
} from "@/lib/utils";

export default function StudentDashboard() {
  const { user, data } = useCurrentUser();
  if (!user) return null;

  const courses = coursesForUser(data, user);
  const assignments = assignmentsForCourses(data, courses);
  const rows = assignments.map((a) => {
    const s = submissionFor(data, a.id, user.id);
    return { a, s, status: submissionStatus(a, s), course: courseById(data, a.courseId)! };
  });

  const upcoming = rows.filter((r) => r.status === "open").sort((x, y) => x.a.deadline.localeCompare(y.a.deadline));
  const recent = rows.filter((r) => r.status !== "open").sort((x, y) => y.a.deadline.localeCompare(x.a.deadline));
  const graded = rows.filter((r) => r.s?.grade !== undefined);
  const earned = graded.reduce((n, r) => n + (r.s!.grade ?? 0), 0);
  const possible = graded.reduce((n, r) => n + r.a.maxPoints, 0);
  const average = pct(earned, possible);
  const dueThisWeek = upcoming.filter((r) => daysLeft(r.a.deadline) <= 7).length;
  const missing = rows.filter((r) => r.status === "missing").length;

  const firstName = user.name.split(" ")[0];

  return (
    <>
      <PageHeader eyebrow="Student dashboard" title={`Good to see you, ${firstName}.`} body={`${courses.length} courses this term · ${upcoming.length} assignments still open.`} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Due this week" value={dueThisWeek} hint={dueThisWeek ? "Open the assignment to submit" : "Nothing due in the next 7 days"} tone={dueThisWeek ? "warn" : "default"} />
        <Stat label="Running average" value={possible ? `${average}%` : "—"} hint={possible ? `${earned} of ${possible} marks across ${graded.length} graded` : "No graded work yet"} tone="accent" />
        <Stat label="Missing" value={missing} hint={missing ? "Past deadline without a submission" : "Everything handed in on time"} />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Upcoming deadlines</h2>
          <span className="text-xs text-ink-3">Sorted by due date</span>
        </div>
        {upcoming.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="All caught up" body="There are no open assignments right now. New work from your instructors will show up here." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {upcoming.map(({ a, course }) => {
              const state = deadlineState(a);
              return (
                <Link key={a.id} href={`/student/assignments/${a.id}`} className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-pop">
                  <div className="flex items-start justify-between gap-3">
                    <Chip className={HUE_CLASS[course.hue]}>
                      <span className={cx("h-1.5 w-1.5 rounded-full", HUE_DOT[course.hue])} />
                      {course.code}
                    </Chip>
                    <DeadlineBadge state={state} label={state === "due-soon" ? `Due ${fmtRelative(a.deadline)}` : `Due ${fmtDate(a.deadline)}`} />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold leading-snug group-hover:text-pine-700">{a.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-2">{a.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between text-xs text-ink-3">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5" /> {a.maxPoints} marks · {userById(data, a.createdBy)?.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-pine-700">
                      Submit <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-3 font-serif text-xl font-semibold">Submitted and past work</h2>
          {recent.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Nothing submitted yet" body="Your submissions, grades and feedback will be listed here." />
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-paper-2 text-left text-xs uppercase tracking-wider text-ink-3">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Assignment</th>
                    <th className="hidden px-4 py-3 font-semibold sm:table-cell">Deadline</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recent.map(({ a, s, status, course }) => (
                    <tr key={a.id} className="hover:bg-paper/70">
                      <td className="px-4 py-3">
                        <Link href={`/student/assignments/${a.id}`} className="font-semibold text-ink hover:text-pine-700">
                          {a.title}
                        </Link>
                        <p className="text-xs text-ink-3">{course.code}</p>
                      </td>
                      <td className="hidden px-4 py-3 text-ink-2 sm:table-cell">{fmtDate(a.deadline)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{s?.grade !== undefined ? `${s.grade} / ${a.maxPoints}` : <span className="text-ink-3">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside>
          <h2 className="mb-3 font-serif text-xl font-semibold">Your courses</h2>
          <div className="space-y-3">
            {courses.map((c) => {
              const cr = rows.filter((r) => r.a.courseId === c.id);
              const g = cr.filter((r) => r.s?.grade !== undefined);
              const e = g.reduce((n, r) => n + (r.s!.grade ?? 0), 0);
              const p = g.reduce((n, r) => n + r.a.maxPoints, 0);
              return (
                <div key={c.id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <Chip className={HUE_CLASS[c.hue]}>{c.code}</Chip>
                    <span className="text-xs font-semibold text-ink-2">{p ? `${pct(e, p)}%` : "No grades"}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{c.title}</p>
                  <p className="text-xs text-ink-3">{userById(data, c.instructorId)?.name}</p>
                  <ProgressBar value={p ? pct(e, p) : 0} className="mt-3" />
                  <p className="mt-1.5 text-[11px] text-ink-3">
                    {cr.length} assignments · {g.length} graded
                  </p>
                </div>
              );
            })}
          </div>
        </aside>
      </section>
    </>
  );
}
