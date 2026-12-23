import Link from "next/link";
import { ArrowRight, BarChart3, CalendarClock, CheckCircle2, FileUp, GraduationCap, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { DemoNote, Logo } from "@/components/ui";

const features = [
  { icon: CalendarClock, title: "Deadlines that are impossible to miss", body: "Every assignment carries a due date. Students see what is due this week, what is overdue and what is already in." },
  { icon: FileUp, title: "One submission per student", body: "Upload a file and a short answer. Resubmit before the deadline; the latest version is what the instructor sees." },
  { icon: MessageSquareText, title: "Grades with written feedback", body: "Instructors mark out of the assignment total and leave notes. Students get a running average per course." },
  { icon: BarChart3, title: "Class analytics", body: "Submission rates, grade distribution and late patterns per assignment, so an instructor knows where the class is struggling." },
];

const steps = [
  { n: "01", who: "Instructor", text: "Publishes an assignment with a brief, a deadline and the marks available." },
  { n: "02", who: "Student", text: "Uploads the work and a short note before the deadline. Can replace it until then." },
  { n: "03", who: "Instructor", text: "Reviews the submission queue, grades and writes feedback." },
  { n: "04", who: "Student", text: "Sees the mark, the feedback and how the term is going." },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="#how" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-ink-2 hover:text-ink sm:inline-block">
            How it works
          </Link>
          <Link href="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link href="/login?role=student" className="btn btn-primary">
            Try the demo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main>
        <section className="grain relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-16">
            <div>
              <p className="eyebrow mb-4">Rwanda Coding Academy · Online submission system</p>
              <h1 className="font-serif text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
                Assignments in, <span className="text-pine-700">feedback</span> out. Nothing lost in between.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
                EduCanvas gives instructors one place to publish coursework and grade it, and gives students a clear view of what is due, what was
                submitted and how they are doing.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/login?role=student" className="btn btn-primary px-5 py-3 text-base">
                  <GraduationCap className="h-5 w-5" />
                  Enter as a student
                </Link>
                <Link href="/login?role=instructor" className="btn btn-accent px-5 py-3 text-base">
                  <Users className="h-5 w-5" />
                  Enter as an instructor
                </Link>
              </div>
              <DemoNote className="mt-6" />
            </div>

            <div className="relative">
              <div className="card rotate-[-1.5deg] p-5 shadow-pop">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-3">WEB301 · Web Technologies</p>
                    <p className="mt-1 font-serif text-xl font-semibold">Accessibility audit of a government site</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-marigold-100 px-2.5 py-0.5 text-xs font-semibold text-marigold-800 ring-1 ring-marigold-200">Due in 2 days</span>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    ["Aline Uwase", "audit-irembo.pdf", "22 / 25"],
                    ["Kevin Mugisha", "wcag-report.docx", "19 / 25"],
                    ["Elvin Humura", "a11y-findings.zip", "Needs grading"],
                  ].map(([name, file, mark]) => (
                    <div key={name} className="flex items-center justify-between rounded-xl bg-paper px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-pine-100 text-[11px] font-bold text-pine-800">
                          {name
                            .split(" ")
                            .map((p) => p[0])
                            .join("")}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{name}</p>
                          <p className="text-xs text-ink-3">{file}</p>
                        </div>
                      </div>
                      <span className={mark.includes("/") ? "text-sm font-semibold text-pine-700" : "rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800"}>{mark}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card relative -mt-4 ml-2 hidden w-60 rotate-[2deg] p-4 sm:block lg:-ml-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Feedback</p>
                <p className="mt-1 text-sm leading-snug text-ink-2">Thorough audit. Severity ratings were well justified; try a screen reader next time.</p>
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-pine-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Graded 22 / 25
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <p className="eyebrow">What it does</p>
          <h2 className="mt-2 max-w-xl font-serif text-3xl font-semibold tracking-tight">Built around the way coursework actually moves.</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="card p-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-50 text-pine-700 ring-1 ring-pine-200">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="bg-pine-900 text-white">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <p className="eyebrow text-marigold-400">How it works</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Four steps, two roles.</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-4">
              {steps.map((s) => (
                <li key={s.n} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="font-serif text-3xl text-marigold-400">{s.n}</p>
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-pine-300">{s.who}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/85">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/login?role=instructor" className="btn btn-accent">
                Open the instructor dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="flex items-center gap-2 text-sm text-white/70">
                <ShieldCheck className="h-4 w-4" /> No account needed. The demo resets from your browser storage.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p>EduCanvas · Online Submission System for Rwanda Coding Academy.</p>
        <p>
          Original system: Java, JSP, Hibernate and MySQL. This demo re-implements it as a browser app.{" "}
          <a href="https://github.com/humuraelvin/EduCanvas" className="font-semibold text-pine-700 hover:underline">
            Source
          </a>
        </p>
      </footer>
    </div>
  );
}
