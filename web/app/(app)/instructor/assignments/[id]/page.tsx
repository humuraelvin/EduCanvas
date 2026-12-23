"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Download, FileText, Inbox, Pencil, Save, Trash2, X } from "lucide-react";
import { Avatar, Chip, DeadlineBadge, EmptyState, PageHeader, Stat, StatusBadge } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { store } from "@/lib/store";
import { courseById, cx, deadlineState, fmtBytes, fmtDateTime, fmtRelative, HUE_CLASS, pct, submissionsForAssignment, submissionStatus, userById } from "@/lib/utils";
import type { Submission } from "@/lib/types";

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function InstructorAssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, data } = useCurrentUser();
  const assignment = data.assignments.find((a) => a.id === id);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<"all" | "ungraded" | "missing">("all");

  // Edit form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [maxPoints, setMaxPoints] = useState(20);

  useEffect(() => {
    if (assignment && editing) {
      setTitle(assignment.title);
      setDescription(assignment.description);
      setDeadline(toLocalInput(assignment.deadline));
      setMaxPoints(assignment.maxPoints);
    }
  }, [assignment, editing]);

  if (!user) return null;
  if (!assignment) {
    return (
      <EmptyState
        title="Assignment not found"
        body="It may have been deleted."
        action={
          <Link href="/instructor" className="btn btn-primary">
            Back to assignments
          </Link>
        }
      />
    );
  }

  const course = courseById(data, assignment.courseId)!;
  const subs = submissionsForAssignment(data, assignment.id);
  const enrolled = course.studentIds.map((sid) => userById(data, sid)!).filter(Boolean);
  const submittedIds = new Set(subs.map((s) => s.studentId));
  const missing = enrolled.filter((u) => !submittedIds.has(u.id));
  const graded = subs.filter((s) => s.grade !== undefined);
  const avg = graded.length ? Math.round(graded.reduce((n, s) => n + (s.grade ?? 0), 0) / graded.length) : null;
  const late = subs.filter((s) => new Date(s.submittedAt) > new Date(assignment.deadline)).length;
  const state = deadlineState(assignment);

  const selected = subs.find((s) => s.id === selectedId) ?? null;

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    const dl = new Date(deadline);
    if (title.trim().length < 4 || Number.isNaN(dl.getTime()) || maxPoints < 1) return;
    store.updateAssignment(assignment!.id, { title: title.trim(), description: description.trim(), deadline: dl.toISOString(), maxPoints });
    setEditing(false);
  }
  function remove() {
    if (confirm(`Delete "${assignment!.title}" and its ${subs.length} submissions? This cannot be undone.`)) {
      store.deleteAssignment(assignment!.id);
      router.push("/instructor");
    }
  }

  const listed = view === "ungraded" ? subs.filter((s) => s.grade === undefined) : subs;

  return (
    <>
      <Link href="/instructor" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Assignments
      </Link>

      {editing ? (
        <form onSubmit={saveEdit} className="card mb-8 p-6">
          <p className="eyebrow">Edit assignment</p>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="e-title" className="label">
                Title
              </label>
              <input id="e-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label htmlFor="e-desc" className="label">
                Brief
              </label>
              <textarea id="e-desc" className="input min-h-28" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="e-deadline" className="label">
                  Deadline
                </label>
                <input id="e-deadline" type="datetime-local" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div>
                <label htmlFor="e-points" className="label">
                  Marks available
                </label>
                <input id="e-points" type="number" min={1} max={100} className="input" value={maxPoints} onChange={(e) => setMaxPoints(Number(e.target.value))} />
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <button type="submit" className="btn btn-primary">
              <Save className="h-4 w-4" /> Save changes
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <PageHeader
          eyebrow={`${course.code} · ${course.title}`}
          title={assignment.title}
          body={assignment.description}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>
                <Pencil className="h-4 w-4" /> Edit
              </button>
              <button type="button" className="btn btn-danger" onClick={remove}>
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </>
          }
        />
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-ink-2">
        <DeadlineBadge state={state} label={state === "overdue" ? `Closed ${fmtRelative(assignment.deadline)}` : `Due ${fmtRelative(assignment.deadline)}`} />
        <span>{fmtDateTime(assignment.deadline)}</span>
        <span aria-hidden>·</span>
        <span>{assignment.maxPoints} marks</span>
        {assignment.attachmentName && (
          <>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" /> {assignment.attachmentName}
            </span>
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Submitted" value={`${subs.length} / ${enrolled.length}`} hint={`${pct(subs.length, enrolled.length)}% of the class`} />
        <Stat label="To grade" value={subs.length - graded.length} tone={subs.length - graded.length ? "warn" : "default"} hint={subs.length - graded.length ? "Select a row to grade it" : "Nothing waiting"} />
        <Stat label="Class average" value={avg !== null ? `${pct(avg, assignment.maxPoints)}%` : "—"} hint={avg !== null ? `${avg} of ${assignment.maxPoints} marks` : "No grades yet"} tone="accent" />
        <Stat label="Late" value={late} hint="Submitted after the deadline" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Submissions</h2>
            <div className="flex gap-1 rounded-xl bg-paper-2 p-1" role="tablist">
              {(
                [
                  ["all", `All (${subs.length})`],
                  ["ungraded", `Ungraded (${subs.length - graded.length})`],
                  ["missing", `Missing (${missing.length})`],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={view === k}
                  onClick={() => setView(k)}
                  className={cx("rounded-lg px-2.5 py-1 text-xs font-semibold transition", view === k ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-ink-2 hover:text-ink")}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {view === "missing" ? (
            missing.length === 0 ? (
              <EmptyState icon={Check} title="Everyone has submitted" body="All enrolled students have handed in work for this assignment." />
            ) : (
              <div className="card divide-y divide-line">
                {missing.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                    <Avatar name={u.name} size="sm" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{u.name}</p>
                      <p className="text-xs text-ink-3">{u.email}</p>
                    </div>
                    <StatusBadge status={state === "overdue" ? "missing" : "open"} />
                  </div>
                ))}
              </div>
            )
          ) : listed.length === 0 ? (
            <EmptyState icon={Inbox} title={subs.length === 0 ? "No submissions yet" : "Everything is graded"} body={subs.length === 0 ? "Submissions will appear here as students upload their work." : "Nice work. Switch to All to review marks."} />
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-paper-2 text-left text-xs uppercase tracking-wider text-ink-3">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="hidden px-4 py-3 font-semibold md:table-cell">Submitted</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {listed.map((s) => {
                    const u = userById(data, s.studentId);
                    const isLate = new Date(s.submittedAt) > new Date(assignment.deadline);
                    const active = s.id === selectedId;
                    return (
                      <tr
                        key={s.id}
                        className={cx("cursor-pointer transition", active ? "bg-pine-50" : "hover:bg-paper/70")}
                        onClick={() => setSelectedId(s.id)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedId(s.id);
                          }
                        }}
                        aria-selected={active}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={u?.name ?? "?"} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{u?.name}</p>
                              <p className="truncate text-xs text-ink-3">{s.fileName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 text-ink-2 md:table-cell">
                          {fmtDateTime(s.submittedAt)}
                          {isLate && <span className="ml-2 rounded bg-clay-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-clay-800">Late</span>}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={submissionStatus(assignment, s)} />
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{s.grade !== undefined ? `${s.grade} / ${assignment.maxPoints}` : <span className="text-ink-3">—</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          {selected ? (
            <GradePanel key={selected.id} submission={selected} maxPoints={assignment.maxPoints} onClose={() => setSelectedId(null)} studentName={userById(data, selected.studentId)?.name ?? ""} deadline={assignment.deadline} />
          ) : (
            <div className="card border-dashed p-6 text-center text-sm text-ink-2">
              <Pencil className="mx-auto h-5 w-5 text-ink-3" />
              <p className="mt-2 font-semibold text-ink">Select a submission to grade it</p>
              <p className="mt-1 text-xs">Marks are out of {assignment.maxPoints}. Feedback is shown to the student straight away.</p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function GradePanel({ submission, maxPoints, onClose, studentName, deadline }: { submission: Submission; maxPoints: number; onClose: () => void; studentName: string; deadline: string }) {
  const [grade, setGrade] = useState<string>(submission.grade !== undefined ? String(submission.grade) : "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const isLate = new Date(submission.submittedAt) > new Date(deadline);

  function save(e: FormEvent) {
    e.preventDefault();
    const g = Number(grade);
    if (grade === "" || Number.isNaN(g) || g < 0 || g > maxPoints) return setError(`Enter a mark between 0 and ${maxPoints}.`);
    setError("");
    store.grade(submission.id, Math.round(g * 2) / 2, feedback.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <form onSubmit={save} className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={studentName} />
          <div>
            <p className="text-sm font-semibold">{studentName}</p>
            <p className="text-xs text-ink-3">{fmtDateTime(submission.submittedAt)}</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="rounded-md p-1 text-ink-3 hover:bg-paper-2 hover:text-ink" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-paper p-3">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 shrink-0 text-pine-700" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{submission.fileName}</p>
            <p className="text-xs text-ink-3">{fmtBytes(submission.fileSize)}</p>
          </div>
          <button type="button" className="btn btn-ghost px-2.5 py-1.5" onClick={() => alert("In the original system this would download the file from the server's uploads folder.")} aria-label="Download file">
            <Download className="h-4 w-4" />
          </button>
        </div>
        {isLate && <p className="mt-2 text-xs font-semibold text-clay-700">Submitted after the deadline.</p>}
        {submission.textAnswer && (
          <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Student note</span>
            <br />
            {submission.textAnswer}
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
        <div>
          <label htmlFor="grade" className="label">
            Mark
          </label>
          <div className="flex items-center gap-2">
            <input id="grade" type="number" step={0.5} min={0} max={maxPoints} className="input" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="0" />
            <span className="whitespace-nowrap text-sm text-ink-2">/ {maxPoints}</span>
          </div>
        </div>
        <Chip className={cx("mb-1 py-1", grade !== "" ? HUE_CLASS.pine : "bg-paper-2 text-ink-3 ring-line")}>{grade !== "" && !Number.isNaN(Number(grade)) ? `${pct(Number(grade), maxPoints)}%` : "—"}</Chip>
      </div>
      <div className="mt-3">
        <label htmlFor="feedback" className="label">
          Feedback
        </label>
        <textarea id="feedback" className="input min-h-28 resize-y" placeholder="What was done well, what to improve." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>
      {error && (
        <p className="mt-3 text-sm font-medium text-clay-700" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={cx("btn mt-4 w-full py-3", saved ? "bg-pine-100 text-pine-800" : "btn-primary")}>
        {saved ? (
          <>
            <Check className="h-4 w-4" /> Saved
          </>
        ) : (
          <>
            <Save className="h-4 w-4" /> {submission.grade !== undefined ? "Update grade" : "Save grade"}
          </>
        )}
      </button>
    </form>
  );
}
