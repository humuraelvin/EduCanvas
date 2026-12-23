"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, Paperclip, Trash2, UploadCloud, X } from "lucide-react";
import { Chip, DeadlineBadge, EmptyState, ProgressBar, StatusBadge } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { store } from "@/lib/store";
import { courseById, cx, deadlineState, fmtBytes, fmtDateTime, fmtRelative, HUE_CLASS, letter, pct, submissionFor, submissionStatus, userById } from "@/lib/utils";

type Picked = { name: string; size: number };

export default function StudentAssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const { user, data } = useCurrentUser();
  const assignment = data.assignments.find((a) => a.id === id);

  const [file, setFile] = useState<Picked | null>(null);
  const [text, setText] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  if (!user) return null;
  if (!assignment) {
    return (
      <EmptyState
        title="Assignment not found"
        body="It may have been removed by the instructor."
        action={
          <Link href="/student" className="btn btn-primary">
            Back to dashboard
          </Link>
        }
      />
    );
  }

  const course = courseById(data, assignment.courseId)!;
  const instructor = userById(data, assignment.createdBy);
  const submission = submissionFor(data, assignment.id, user.id);
  const status = submissionStatus(assignment, submission);
  const dState = deadlineState(assignment);
  const closed = dState === "overdue";
  const canSubmit = !closed && status !== "graded";
  const uploading = progress !== null && progress < 100;

  function pick(f: File | undefined) {
    if (!f) return;
    setFile({ name: f.name, size: f.size });
  }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files?.[0]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || uploading) return;
    setDone(false);
    setProgress(0);
    const total = 1200 + Math.min(2500, file.size / 4000);
    const started = Date.now();
    timer.current = window.setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - started) / total) * 100));
      setProgress(p);
      if (p >= 100) {
        if (timer.current) window.clearInterval(timer.current);
        store.submit({ assignmentId: assignment!.id, studentId: user!.id, fileName: file.name, fileSize: file.size, textAnswer: text.trim() });
        setDone(true);
        setFile(null);
        setText("");
        setProgress(null);
      }
    }, 60);
  }

  function remove() {
    if (submission && confirm("Remove your submission? You can upload again before the deadline.")) {
      store.deleteSubmission(submission.id);
      setDone(false);
    }
  }

  return (
    <>
      <Link href="/student" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <Chip className={HUE_CLASS[course.hue]}>{course.code}</Chip>
            <span className="text-sm text-ink-2">{course.title}</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">{assignment.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-2">
            <DeadlineBadge state={dState} label={closed ? `Closed ${fmtRelative(assignment.deadline)}` : `Due ${fmtRelative(assignment.deadline)}`} />
            <span>{fmtDateTime(assignment.deadline)}</span>
            <span aria-hidden>·</span>
            <span>{assignment.maxPoints} marks</span>
            <span aria-hidden>·</span>
            <span>Set by {instructor?.name}</span>
          </div>

          <div className="card mt-6 p-6">
            <p className="eyebrow">Brief</p>
            <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{assignment.description}</p>
            {assignment.attachmentName && (
              <button
                type="button"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-medium hover:bg-paper-2"
                onClick={() => alert(`In the original system this would download ${assignment.attachmentName}.`)}
              >
                <Paperclip className="h-4 w-4 text-ink-3" /> {assignment.attachmentName}
              </button>
            )}
          </div>

          {submission?.grade !== undefined && (
            <div className="card mt-6 border-pine-200 bg-pine-50 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">Result</p>
                  <p className="mt-1 font-serif text-4xl font-semibold">
                    {submission.grade}
                    <span className="text-xl text-ink-3"> / {assignment.maxPoints}</span>
                  </p>
                </div>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white font-serif text-2xl font-semibold text-pine-800 ring-1 ring-pine-200">
                  {letter(pct(submission.grade, assignment.maxPoints))}
                </span>
              </div>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-ink-3">Feedback from {instructor?.name}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink">{submission.feedback || "No written feedback."}</p>
              {submission.gradedAt && <p className="mt-3 text-xs text-ink-3">Graded {fmtDateTime(submission.gradedAt)}</p>}
            </div>
          )}
        </article>

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">Your submission</h2>
              <StatusBadge status={status} />
            </div>

            {submission ? (
              <div className="mt-4 rounded-xl border border-line bg-paper p-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-pine-700 ring-1 ring-line">
                    <FileText className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{submission.fileName}</p>
                    <p className="text-xs text-ink-3">
                      {fmtBytes(submission.fileSize)} · {fmtDateTime(submission.submittedAt)}
                    </p>
                  </div>
                </div>
                {submission.textAnswer && <p className="mt-3 border-t border-line pt-3 text-sm text-ink-2">{submission.textAnswer}</p>}
                {canSubmit && (
                  <button type="button" onClick={remove} className="btn btn-danger mt-3 w-full py-2">
                    <Trash2 className="h-4 w-4" /> Remove submission
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink-2">{closed ? "The deadline has passed and nothing was submitted." : "Nothing uploaded yet."}</p>
            )}

            {done && (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-pine-100 px-3 py-2 text-sm font-medium text-pine-800" role="status">
                <CheckCircle2 className="h-4 w-4" /> Submission received.
              </p>
            )}
          </div>

          {canSubmit && (
            <form onSubmit={onSubmit} className="card p-5">
              <h2 className="font-serif text-lg font-semibold">{submission ? "Replace your work" : "Upload your work"}</h2>
              <p className="mt-1 text-xs text-ink-3">Files are not uploaded anywhere in demo mode; only the name and size are kept.</p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cx(
                  "mt-4 rounded-xl border-2 border-dashed p-4 text-center transition",
                  dragging ? "border-pine-500 bg-pine-50" : "border-line bg-paper",
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="sr-only"
                  id="file"
                  onChange={(e) => pick(e.target.files?.[0])}
                  accept=".zip,.pdf,.docx,.doc,.txt,.java,.py,.js,.ts,.png,.jpg,.ino,.csv,.xlsx,.pptx"
                />
                {file ? (
                  <div className="flex items-center gap-3 text-left">
                    <FileText className="h-5 w-5 shrink-0 text-pine-700" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{file.name}</p>
                      <p className="text-xs text-ink-3">{fmtBytes(file.size)}</p>
                    </div>
                    <button type="button" onClick={() => setFile(null)} className="rounded-md p-1 text-ink-3 hover:bg-paper-2 hover:text-ink" aria-label="Remove file" disabled={uploading}>
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label htmlFor="file" className="block cursor-pointer py-3">
                    <UploadCloud className="mx-auto h-7 w-7 text-pine-600" />
                    <p className="mt-2 text-sm font-semibold">Drop a file here or browse</p>
                    <p className="mt-0.5 text-xs text-ink-3">ZIP, PDF, DOCX or source files</p>
                  </label>
                )}
              </div>

              <label htmlFor="answer" className="label mt-4">
                Note to your instructor <span className="font-normal text-ink-3">(optional)</span>
              </label>
              <textarea id="answer" className="input min-h-24 resize-y" placeholder="Anything they should know before marking: what works, what you ran out of time for." value={text} onChange={(e) => setText(e.target.value)} />

              {progress !== null && (
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-ink-2">
                    <span>Uploading…</span>
                    <span className="tabular-nums">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} />
                </div>
              )}

              <button type="submit" className="btn btn-primary mt-4 w-full py-3" disabled={!file || uploading}>
                <UploadCloud className="h-4 w-4" />
                {uploading ? "Uploading" : submission ? "Replace submission" : "Submit assignment"}
              </button>
            </form>
          )}

          {!canSubmit && status === "graded" && <p className="text-xs text-ink-3">This assignment has been graded and is now locked.</p>}
        </aside>
      </div>
    </>
  );
}
