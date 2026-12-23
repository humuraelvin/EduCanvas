"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardList, Plus, Users } from "lucide-react";
import { Chip, DeadlineBadge, EmptyState, PageHeader, ProgressBar, Stat } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { assignmentsForCourses, courseById, coursesForUser, cx, deadlineState, fmtDate, fmtRelative, HUE_CLASS, HUE_DOT, pct, submissionsForAssignment } from "@/lib/utils";

type Filter = "all" | "open" | "closed";

export default function InstructorDashboard() {
  const { user, data } = useCurrentUser();
  const [filter, setFilter] = useState<Filter>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  if (!user) return null;

  const courses = coursesForUser(data, user);
  const all = assignmentsForCourses(data, courses).map((a) => {
    const course = courseById(data, a.courseId)!;
    const subs = submissionsForAssignment(data, a.id);
    const ungraded = subs.filter((s) => s.grade === undefined).length;
    return { a, course, subs, ungraded, state: deadlineState(a), enrolled: course.studentIds.length };
  });

  const toGrade = all.reduce((n, r) => n + r.ungraded, 0);
  const open = all.filter((r) => r.state !== "overdue").length;
  const studentCount = new Set(courses.flatMap((c) => c.studentIds)).size;

  const rows = all
    .filter((r) => (filter === "all" ? true : filter === "open" ? r.state !== "overdue" : r.state === "overdue"))
    .filter((r) => courseFilter === "all" || r.course.id === courseFilter)
    .sort((x, y) => (x.state === "overdue") === (y.state === "overdue") ? (x.state === "overdue" ? y.a.deadline.localeCompare(x.a.deadline) : x.a.deadline.localeCompare(y.a.deadline)) : x.state === "overdue" ? 1 : -1);

  return (
    <>
      <PageHeader
        eyebrow="Instructor dashboard"
        title={`Your assignments, ${user.name.split(" ")[0]}.`}
        body={`${courses.length} courses · ${studentCount} students · ${all.length} assignments published.`}
        actions={
          <Link href="/instructor/assignments/new" className="btn btn-primary">
            <Plus className="h-4 w-4" /> New assignment
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Waiting for grades" value={toGrade} hint={toGrade ? "Submissions without a mark" : "Inbox zero"} tone={toGrade ? "warn" : "default"} />
        <Stat label="Open assignments" value={open} hint="Deadline still ahead" tone="accent" />
        <Stat label="Students" value={studentCount} hint={courses.map((c) => c.code).join(" · ")} />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl bg-paper-2 p-1" role="tablist" aria-label="Filter by status">
          {(["all", "open", "closed"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cx("rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition", filter === f ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-ink-2 hover:text-ink")}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-2">
          Course
          <select className="input input-sm" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={ClipboardList}
            title="No assignments here"
            body={all.length === 0 ? "Publish your first assignment to start collecting submissions." : "Try a different filter."}
            action={
              <Link href="/instructor/assignments/new" className="btn btn-primary">
                <Plus className="h-4 w-4" /> New assignment
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {rows.map(({ a, course, subs, ungraded, state, enrolled }) => (
            <Link key={a.id} href={`/instructor/assignments/${a.id}`} className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-pop">
              <div className="flex items-start justify-between gap-3">
                <Chip className={HUE_CLASS[course.hue]}>
                  <span className={cx("h-1.5 w-1.5 rounded-full", HUE_DOT[course.hue])} />
                  {course.code}
                </Chip>
                <DeadlineBadge state={state} label={state === "overdue" ? `Closed ${fmtDate(a.deadline)}` : state === "due-soon" ? `Due ${fmtRelative(a.deadline)}` : `Due ${fmtDate(a.deadline)}`} />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold leading-snug group-hover:text-pine-700">{a.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-2">{a.description}</p>
              </div>
              <div className="mt-auto">
                <div className="flex items-center justify-between text-xs text-ink-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    {subs.length} of {enrolled} submitted
                  </span>
                  {ungraded > 0 ? <span className="font-semibold text-marigold-700">{ungraded} to grade</span> : subs.length > 0 ? <span className="font-semibold text-pine-700">All graded</span> : <span>{a.maxPoints} marks</span>}
                </div>
                <ProgressBar value={pct(subs.length, enrolled)} className="mt-2" tone={state === "overdue" && subs.length < enrolled ? "marigold" : "pine"} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
