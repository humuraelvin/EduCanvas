"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Paperclip, Send, X } from "lucide-react";
import { Chip } from "@/components/ui";
import { useCurrentUser } from "@/lib/hooks";
import { store } from "@/lib/store";
import { coursesForUser, HUE_CLASS } from "@/lib/utils";

function defaultDeadline() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  d.setHours(23, 59, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function NewAssignmentPage() {
  const { user, data } = useCurrentUser();
  const router = useRouter();
  const courses = user ? coursesForUser(data, user) : [];

  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [maxPoints, setMaxPoints] = useState(20);
  const [attachment, setAttachment] = useState<string>("");
  const [error, setError] = useState("");

  if (!user) return null;
  const selected = courses.find((c) => c.id === (courseId || courses[0]?.id));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const cid = courseId || courses[0]?.id;
    if (!cid) return setError("You have no courses to publish to.");
    if (title.trim().length < 4) return setError("Give the assignment a clear title.");
    if (description.trim().length < 20) return setError("Write a brief students can act on (at least 20 characters).");
    const dl = new Date(deadline);
    if (Number.isNaN(dl.getTime()) || dl.getTime() < Date.now()) return setError("The deadline must be in the future.");
    if (!maxPoints || maxPoints < 1 || maxPoints > 100) return setError("Marks available must be between 1 and 100.");
    const a = store.createAssignment({
      courseId: cid,
      title: title.trim(),
      description: description.trim(),
      deadline: dl.toISOString(),
      maxPoints,
      createdBy: user!.id,
      attachmentName: attachment || undefined,
    });
    router.push(`/instructor/assignments/${a.id}`);
  }

  return (
    <>
      <Link href="/instructor" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Assignments
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <form onSubmit={onSubmit} className="card p-6 sm:p-8" noValidate>
          <p className="eyebrow">New assignment</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight">Publish coursework</h1>
          <p className="mt-1 text-sm text-ink-2">Students enrolled in the course will see it on their dashboard immediately.</p>

          <div className="mt-7 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="course" className="label">
                  Course
                </label>
                <select id="course" className="input" value={courseId || courses[0]?.id || ""} onChange={(e) => setCourseId(e.target.value)}>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="points" className="label">
                  Marks available
                </label>
                <input id="points" type="number" min={1} max={100} className="input" value={maxPoints} onChange={(e) => setMaxPoints(Number(e.target.value))} />
              </div>
            </div>
            <div>
              <label htmlFor="title" className="label">
                Title
              </label>
              <input id="title" className="input" placeholder="e.g. Build a REST API for a bookshop" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            </div>
            <div>
              <label htmlFor="desc" className="label">
                Brief
              </label>
              <textarea
                id="desc"
                className="input min-h-36 resize-y"
                placeholder="What should students deliver, how will it be assessed, and what must be included in the submission?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <p className="mt-1 text-right text-xs text-ink-3">{description.length} characters</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="deadline" className="label">
                  Deadline
                </label>
                <input id="deadline" type="datetime-local" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div>
                <span className="label">Brief attachment (optional)</span>
                {attachment ? (
                  <div className="input flex items-center justify-between">
                    <span className="flex items-center gap-2 truncate text-sm">
                      <Paperclip className="h-4 w-4 text-ink-3" /> {attachment}
                    </span>
                    <button type="button" onClick={() => setAttachment("")} className="rounded p-0.5 text-ink-3 hover:text-ink" aria-label="Remove attachment">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="btn btn-ghost w-full cursor-pointer justify-start font-medium">
                    <Paperclip className="h-4 w-4" /> Attach a file
                    <input type="file" className="sr-only" onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? "")} />
                  </label>
                )}
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-5 rounded-xl bg-clay-100 px-3 py-2 text-sm font-medium text-clay-800" role="alert">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary">
              <Send className="h-4 w-4" /> Publish assignment
            </button>
            <Link href="/instructor" className="btn btn-ghost">
              Cancel
            </Link>
          </div>
        </form>

        <aside>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">Preview</p>
          <div className="card p-5">
            {selected && <Chip className={HUE_CLASS[selected.hue]}>{selected.code}</Chip>}
            <p className="mt-2 font-serif text-lg font-semibold leading-snug">{title || "Untitled assignment"}</p>
            <p className="mt-1 line-clamp-4 text-sm text-ink-2">{description || "The brief will appear here as you type."}</p>
            <p className="mt-3 text-xs text-ink-3">
              {maxPoints || 0} marks · {selected?.studentIds.length ?? 0} students will be notified
            </p>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-3">
            The original system stored the title, description and deadline in MySQL via Hibernate. The demo keeps the same shape, plus the marks available.
          </p>
        </aside>
      </div>
    </>
  );
}
