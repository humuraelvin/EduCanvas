"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Avatar, Chip, EmptyState, PageHeader, Stat } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { assignmentsForCourses, courseById, coursesForUser, cx, HUE_CLASS, HUE_HEX, pct, submissionsForAssignment, userById } from "@/lib/utils";

const TOOLTIP = { borderRadius: 12, border: "1px solid #ddd6c8", fontSize: 13 } as const;
const AXIS = { fontSize: 12, fill: "#7b847e" } as const;

export default function AnalyticsPage() {
  const { user, data } = useCurrentUser();
  const [courseId, setCourseId] = useState("all");
  if (!user) return null;

  const courses = coursesForUser(data, user);
  const scoped = courseId === "all" ? courses : courses.filter((c) => c.id === courseId);
  const assignments = assignmentsForCourses(data, scoped);
  const closed = assignments.filter((a) => new Date(a.deadline).getTime() < Date.now());

  const perAssignment = assignments.map((a) => {
    const course = courseById(data, a.courseId)!;
    const subs = submissionsForAssignment(data, a.id);
    const graded = subs.filter((s) => s.grade !== undefined);
    const avgPct = graded.length ? Math.round(graded.reduce((n, s) => n + pct(s.grade!, a.maxPoints), 0) / graded.length) : null;
    const late = subs.filter((s) => new Date(s.submittedAt) > new Date(a.deadline)).length;
    return {
      id: a.id,
      name: a.title.length > 19 ? a.title.slice(0, 18) + "…" : a.title,
      full: a.title,
      code: course.code,
      hue: course.hue,
      submitted: subs.length,
      enrolled: course.studentIds.length,
      rate: pct(subs.length, course.studentIds.length),
      avgPct,
      late,
      graded: graded.length,
      ungraded: subs.length - graded.length,
      closed: new Date(a.deadline).getTime() < Date.now(),
    };
  });

  const allSubs = assignments.flatMap((a) => submissionsForAssignment(data, a.id).map((s) => ({ s, a })));
  const gradedSubs = allSubs.filter((x) => x.s.grade !== undefined);
  const overallAvg = gradedSubs.length ? Math.round(gradedSubs.reduce((n, x) => n + pct(x.s.grade!, x.a.maxPoints), 0) / gradedSubs.length) : null;
  const closedRate = closed.length ? Math.round(perAssignment.filter((p) => p.closed).reduce((n, p) => n + p.rate, 0) / closed.length) : null;
  const lateTotal = perAssignment.reduce((n, p) => n + p.late, 0);

  const bands = [
    { band: "0–49", min: 0, max: 49, fill: "#c2603f" },
    { band: "50–59", min: 50, max: 59, fill: "#d9941f" },
    { band: "60–69", min: 60, max: 69, fill: "#e9ad3b" },
    { band: "70–79", min: 70, max: 79, fill: "#2a8a62" },
    { band: "80–100", min: 80, max: 100, fill: "#17553c" },
  ].map((b) => ({ ...b, count: gradedSubs.filter((x) => pct(x.s.grade!, x.a.maxPoints) >= b.min && pct(x.s.grade!, x.a.maxPoints) <= b.max).length }));

  // Student leaderboard across scoped courses
  const studentIds = Array.from(new Set(scoped.flatMap((c) => c.studentIds)));
  const students = studentIds
    .map((sid) => {
      const mine = gradedSubs.filter((x) => x.s.studentId === sid);
      const earned = mine.reduce((n, x) => n + x.s.grade!, 0);
      const possible = mine.reduce((n, x) => n + x.a.maxPoints, 0);
      const submittedCount = allSubs.filter((x) => x.s.studentId === sid).length;
      return { id: sid, name: userById(data, sid)?.name ?? sid, avg: possible ? pct(earned, possible) : null, graded: mine.length, submitted: submittedCount, of: closed.length };
    })
    .sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1));

  const trend = perAssignment.filter((p) => p.avgPct !== null).map((p) => ({ name: p.name, full: p.full, average: p.avgPct, rate: p.rate }));

  return (
    <>
      <PageHeader
        eyebrow="Class analytics"
        title="Where the class stands"
        body="Submission rates, grade distribution and late patterns across your assignments."
        actions={
          <label className="flex items-center gap-2 text-sm text-ink-2">
            Course
            <select className="input input-sm" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="all">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.title}
                </option>
              ))}
            </select>
          </label>
        }
      />

      {assignments.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          body="Publish an assignment and analytics will build up as submissions and grades come in."
          action={
            <Link href="/instructor/assignments/new" className="btn btn-primary">
              New assignment
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="Average mark" value={overallAvg !== null ? `${overallAvg}%` : "—"} hint={`${gradedSubs.length} graded submissions`} tone="accent" />
            <Stat label="Submission rate" value={closedRate !== null ? `${closedRate}%` : "—"} hint="On closed assignments" />
            <Stat label="Late submissions" value={lateTotal} hint={`${pct(lateTotal, allSubs.length)}% of all submissions`} tone={lateTotal > 0 ? "warn" : "default"} />
            <Stat label="Waiting for grades" value={allSubs.length - gradedSubs.length} hint="Across selected courses" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="font-serif text-lg font-semibold">Submission rate per assignment</h2>
              <p className="text-xs text-ink-3">Share of enrolled students who have submitted</p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={perAssignment} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barSize={14}>
                    <CartesianGrid horizontal={false} stroke="#e6e0d3" />
                    <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={AXIS} />
                    <YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={false} tick={AXIS} interval={0} />
                    <Tooltip cursor={{ fill: "rgba(27,31,29,0.04)" }} contentStyle={TOOLTIP} formatter={(v, _n, item) => [`${v}% (${item.payload.submitted}/${item.payload.enrolled})`, "Submitted"]} labelFormatter={(_l, p) => p?.[0]?.payload?.full ?? ""} />
                    <Bar dataKey="rate" radius={[0, 6, 6, 0]}>
                      {perAssignment.map((p) => (
                        <Cell key={p.id} fill={HUE_HEX[p.hue]} opacity={p.closed ? 1 : 0.55} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-[11px] text-ink-3">Lighter bars are assignments whose deadline is still ahead.</p>
            </div>

            <div className="card p-5">
              <h2 className="font-serif text-lg font-semibold">Grade distribution</h2>
              <p className="text-xs text-ink-3">Graded submissions by percentage band</p>
              <div className="mt-4 h-64">
                {gradedSubs.length === 0 ? (
                  <div className="grid h-full place-items-center text-sm text-ink-3">No grades yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bands} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e6e0d3" />
                      <XAxis dataKey="band" tickLine={false} axisLine={false} tick={AXIS} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS} />
                      <Tooltip cursor={{ fill: "rgba(27,31,29,0.04)" }} contentStyle={TOOLTIP} formatter={(v) => [v, "Submissions"]} labelFormatter={(l) => `${l}%`} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {bands.map((b) => (
                          <Cell key={b.band} fill={b.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="card p-5 lg:col-span-2">
              <h2 className="font-serif text-lg font-semibold">Average mark over the term</h2>
              <p className="text-xs text-ink-3">Class average per graded assignment, in deadline order, alongside submission rate</p>
              <div className="mt-4 h-64">
                {trend.length === 0 ? (
                  <div className="grid h-full place-items-center text-sm text-ink-3">No graded assignments yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e6e0d3" />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} tick={AXIS} />
                      <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={AXIS} />
                      <Tooltip contentStyle={TOOLTIP} formatter={(v, n) => [`${v}%`, n === "average" ? "Average mark" : "Submission rate"]} labelFormatter={(_l, p) => p?.[0]?.payload?.full ?? ""} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={(v) => (v === "average" ? "Average mark" : "Submission rate")} />
                      <Line type="monotone" dataKey="average" stroke="#17553c" strokeWidth={2.5} dot={{ r: 4, fill: "#17553c" }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="rate" stroke="#d9941f" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3, fill: "#d9941f" }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="card overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h2 className="font-serif text-lg font-semibold">Per assignment</h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-paper-2 text-left text-xs uppercase tracking-wider text-ink-3">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Assignment</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Submitted</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Avg</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Late</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {perAssignment.map((p) => (
                    <tr key={p.id} className="hover:bg-paper/70">
                      <td className="px-4 py-2.5">
                        <Link href={`/instructor/assignments/${p.id}`} className="font-semibold hover:text-pine-700">
                          {p.full}
                        </Link>
                        <div className="mt-0.5">
                          <Chip className={HUE_CLASS[p.hue]}>{p.code}</Chip>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-ink-2">
                        {p.submitted}/{p.enrolled}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{p.avgPct !== null ? `${p.avgPct}%` : <span className="font-normal text-ink-3">—</span>}</td>
                      <td className={cx("px-4 py-2.5 text-right tabular-nums", p.late ? "font-semibold text-clay-700" : "text-ink-3")}>{p.late}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h2 className="font-serif text-lg font-semibold">Students</h2>
                <p className="text-xs text-ink-3">Ranked by average on graded work</p>
              </div>
              <ul className="divide-y divide-line">
                {students.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="w-5 text-right text-xs font-semibold tabular-nums text-ink-3">{i + 1}</span>
                    <Avatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-ink-3">
                        {s.submitted} submitted · {s.graded} graded
                      </p>
                    </div>
                    <span className={cx("text-sm font-semibold tabular-nums", s.avg === null ? "text-ink-3" : s.avg >= 70 ? "text-pine-700" : s.avg >= 50 ? "text-marigold-700" : "text-clay-700")}>
                      {s.avg !== null ? `${s.avg}%` : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </>
  );
}
