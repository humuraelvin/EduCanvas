import { differenceInCalendarDays, format, formatDistanceToNowStrict, isPast } from "date-fns";
import type { Assignment, Course, DataSet, Submission, User } from "./types";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function fmtDate(iso: string) {
  return format(new Date(iso), "EEE d MMM");
}
export function fmtDateTime(iso: string) {
  return format(new Date(iso), "d MMM yyyy, HH:mm");
}
export function fmtRelative(iso: string) {
  const d = new Date(iso);
  const dist = formatDistanceToNowStrict(d);
  return isPast(d) ? `${dist} ago` : `in ${dist}`;
}
export function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
export function daysLeft(iso: string) {
  return differenceInCalendarDays(new Date(iso), new Date());
}
export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export type DeadlineState = "overdue" | "due-soon" | "open";
export function deadlineState(a: Assignment): DeadlineState {
  const d = new Date(a.deadline);
  if (isPast(d)) return "overdue";
  if (daysLeft(a.deadline) <= 2) return "due-soon";
  return "open";
}

export type SubmissionStatus = "graded" | "submitted" | "missing" | "open";
export function submissionStatus(a: Assignment, s?: Submission): SubmissionStatus {
  if (s?.grade !== undefined) return "graded";
  if (s) return "submitted";
  return isPast(new Date(a.deadline)) ? "missing" : "open";
}

export function courseById(d: DataSet, id: string): Course | undefined {
  return d.courses.find((c) => c.id === id);
}
export function userById(d: DataSet, id: string): User | undefined {
  return d.users.find((u) => u.id === id);
}
export function coursesForUser(d: DataSet, u: User): Course[] {
  return u.role === "INSTRUCTOR" ? d.courses.filter((c) => c.instructorId === u.id) : d.courses.filter((c) => c.studentIds.includes(u.id));
}
export function assignmentsForCourses(d: DataSet, courses: Course[]): Assignment[] {
  const ids = new Set(courses.map((c) => c.id));
  return d.assignments.filter((a) => ids.has(a.courseId)).sort((a, b) => a.deadline.localeCompare(b.deadline));
}
export function submissionFor(d: DataSet, assignmentId: string, studentId: string): Submission | undefined {
  return d.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
}
export function submissionsForAssignment(d: DataSet, assignmentId: string): Submission[] {
  return d.submissions.filter((s) => s.assignmentId === assignmentId).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
}

export function pct(n: number, max: number) {
  return max > 0 ? Math.round((n / max) * 100) : 0;
}

export function letter(percent: number) {
  if (percent >= 80) return "A";
  if (percent >= 70) return "B";
  if (percent >= 60) return "C";
  if (percent >= 50) return "D";
  return "F";
}

export const HUE_CLASS: Record<Course["hue"], string> = {
  pine: "bg-pine-100 text-pine-800 ring-pine-200",
  marigold: "bg-marigold-100 text-marigold-800 ring-marigold-200",
  clay: "bg-clay-100 text-clay-800 ring-clay-200",
  sky: "bg-sky-100 text-sky-800 ring-sky-200",
  plum: "bg-plum-100 text-plum-800 ring-plum-200",
  moss: "bg-moss-100 text-moss-800 ring-moss-200",
};
export const HUE_DOT: Record<Course["hue"], string> = {
  pine: "bg-pine-600",
  marigold: "bg-marigold-500",
  clay: "bg-clay-500",
  sky: "bg-sky-500",
  plum: "bg-plum-500",
  moss: "bg-moss-500",
};
export const HUE_HEX: Record<Course["hue"], string> = {
  pine: "#1f6b4c",
  marigold: "#d9941f",
  clay: "#c2603f",
  sky: "#2f7fb3",
  plum: "#7d4e9c",
  moss: "#6b8f3a",
};
