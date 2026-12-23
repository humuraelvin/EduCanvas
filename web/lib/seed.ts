import type { Assignment, Course, DataSet, Submission, User } from "./types";

export const DATA_VERSION = 4;

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

function at(daysFromNow: number, hour = 23, minute = 59): string {
  const d = new Date(Date.now() + daysFromNow * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const DEMO_STUDENT_ID = "u-student-1";
export const DEMO_INSTRUCTOR_ID = "u-instr-1";

const users: User[] = [
  { id: DEMO_INSTRUCTOR_ID, name: "Jean Bosco Nsengimana", email: "jb.nsengimana@rca.ac.rw", role: "INSTRUCTOR", group: "Software Engineering" },
  { id: "u-instr-2", name: "Claudine Uwimana", email: "c.uwimana@rca.ac.rw", role: "INSTRUCTOR", group: "Embedded Systems" },
  { id: "u-instr-3", name: "Emmanuel Rukundo", email: "e.rukundo@rca.ac.rw", role: "INSTRUCTOR", group: "Mathematics" },
  { id: DEMO_STUDENT_ID, name: "Elvin Humura", email: "elvin.humura@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-2", name: "Aline Uwase", email: "aline.uwase@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-3", name: "Kevin Mugisha", email: "kevin.mugisha@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-4", name: "Diane Ingabire", email: "diane.ingabire@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-5", name: "Eric Niyonzima", email: "eric.niyonzima@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-6", name: "Sandrine Mukamana", email: "sandrine.mukamana@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-7", name: "Patrick Habimana", email: "patrick.habimana@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-8", name: "Ange Keza", email: "ange.keza@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-9", name: "Yves Ndayisaba", email: "yves.ndayisaba@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-10", name: "Kenny Ishimwe", email: "kenny.ishimwe@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-11", name: "Grace Umutoni", email: "grace.umutoni@rca.ac.rw", role: "STUDENT", group: "Year 2" },
  { id: "u-student-12", name: "Samuel Iradukunda", email: "samuel.iradukunda@rca.ac.rw", role: "STUDENT", group: "Year 2" },
];

const year2 = users.filter((u) => u.role === "STUDENT").map((u) => u.id);

const courses: Course[] = [
  { id: "c-web", code: "WEB301", title: "Web Technologies", instructorId: DEMO_INSTRUCTOR_ID, term: "Term 2 · 2025/26", hue: "pine", studentIds: year2 },
  { id: "c-dsa", code: "CS201", title: "Data Structures & Algorithms", instructorId: DEMO_INSTRUCTOR_ID, term: "Term 2 · 2025/26", hue: "marigold", studentIds: year2 },
  { id: "c-db", code: "DB202", title: "Database Systems", instructorId: DEMO_INSTRUCTOR_ID, term: "Term 2 · 2025/26", hue: "clay", studentIds: year2 },
  { id: "c-emb", code: "ES210", title: "Embedded Systems", instructorId: "u-instr-2", term: "Term 2 · 2025/26", hue: "sky", studentIds: year2 },
  { id: "c-math", code: "MTH204", title: "Discrete Mathematics", instructorId: "u-instr-3", term: "Term 2 · 2025/26", hue: "plum", studentIds: year2 },
];

const assignments: Assignment[] = [
  {
    id: "a-web-1",
    courseId: "c-web",
    title: "Responsive portfolio page",
    description:
      "Build a single-page portfolio with semantic HTML and CSS Grid. It must adapt to 360px, 768px and 1280px viewports without horizontal scroll. Submit the zipped source and a short reflection on the layout decisions you made.",
    deadline: at(-12),
    maxPoints: 20,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-26, 9, 0),
    attachmentName: "portfolio-brief.pdf",
  },
  {
    id: "a-web-2",
    courseId: "c-web",
    title: "REST API with Express and JWT",
    description:
      "Implement a small inventory API with register/login, protected routes and input validation. Include a Postman collection and a README that explains how to run it locally.",
    deadline: at(-3, 17, 0),
    maxPoints: 30,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-17, 10, 30),
  },
  {
    id: "a-web-3",
    courseId: "c-web",
    title: "Accessibility audit of a Rwandan government site",
    description:
      "Pick one irembo.gov.rw service page and audit it against WCAG 2.1 AA. Report at least eight findings with severity, evidence (screenshots) and a concrete fix for each.",
    deadline: at(2, 23, 59),
    maxPoints: 25,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-6, 14, 0),
    attachmentName: "wcag-checklist.xlsx",
  },
  {
    id: "a-dsa-1",
    courseId: "c-dsa",
    title: "Linked list and stack implementation",
    description:
      "Implement a singly linked list and a stack in Java with unit tests. Discuss the time complexity of each operation in a short write-up.",
    deadline: at(-8, 17, 0),
    maxPoints: 20,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-22, 9, 0),
  },
  {
    id: "a-dsa-2",
    courseId: "c-dsa",
    title: "Graph traversal: Kigali bus routes",
    description:
      "Model the provided Kigali bus network as a weighted graph and implement BFS, DFS and Dijkstra to find the cheapest route between any two stops. Submit code plus a trace for Nyabugogo to Kimironko.",
    deadline: at(5, 23, 59),
    maxPoints: 30,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-4, 11, 0),
    attachmentName: "kigali-routes.csv",
  },
  {
    id: "a-db-1",
    courseId: "c-db",
    title: "ER model for a school library",
    description:
      "Design an entity-relationship model for the RCA library (members, loans, reservations, fines). Normalise to 3NF and submit the diagram plus DDL statements for MySQL.",
    deadline: at(-5, 23, 59),
    maxPoints: 20,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-15, 8, 30),
  },
  {
    id: "a-db-2",
    courseId: "c-db",
    title: "SQL query optimisation lab",
    description:
      "Using the sample sales database, rewrite the five slow queries, add appropriate indexes and justify every change with EXPLAIN output before and after.",
    deadline: at(9, 17, 0),
    maxPoints: 25,
    createdBy: DEMO_INSTRUCTOR_ID,
    createdAt: at(-2, 9, 0),
  },
  {
    id: "a-emb-1",
    courseId: "c-emb",
    title: "Arduino soil moisture monitor",
    description:
      "Wire a capacitive soil moisture sensor to an Arduino Uno, log readings over serial every 10 seconds and trigger an LED below a threshold. Submit the sketch, a wiring photo and a 1-minute demo video link.",
    deadline: at(1, 12, 0),
    maxPoints: 20,
    createdBy: "u-instr-2",
    createdAt: at(-9, 13, 0),
  },
  {
    id: "a-math-1",
    courseId: "c-math",
    title: "Problem set 4: Induction and recurrences",
    description:
      "Solve problems 1 to 8 from the handout. Proofs by induction must state the base case and inductive step explicitly. Handwritten work is fine if scanned clearly.",
    deadline: at(14, 23, 59),
    maxPoints: 40,
    createdBy: "u-instr-3",
    createdAt: at(-1, 16, 0),
    attachmentName: "problem-set-4.pdf",
  },
];

type Seeded = {
  assignmentId: string;
  studentId: string;
  fileName: string;
  fileSize: number;
  hoursBeforeDeadline: number;
  textAnswer: string;
  grade?: number;
  feedback?: string;
};

const answers = [
  "I used CSS Grid for the page shell and Flexbox for the card rows. The hardest part was keeping the navigation usable at 360px.",
  "All endpoints return consistent error envelopes. JWT expiry is set to 15 minutes with a refresh route.",
  "I focused on the service application form; the main issues were missing labels and low contrast on the primary button.",
  "Stack is built on top of the linked list; push/pop are O(1), search is O(n). Tests cover empty and single-element cases.",
  "Diagram attached as PNG. I split loans and reservations into separate tables to avoid nullable foreign keys.",
  "Sensor is calibrated for dry (650) and wet (300) readings; threshold set at 480.",
  "Please see the attached report. I also included a second iteration after the lab feedback.",
  "Submitting a bit early. Let me know if the zip is missing anything.",
];

const feedbacks = [
  "Clean structure and sensible breakpoints. Headings could use a clearer hierarchy on mobile.",
  "Good validation coverage. Remember to hash passwords with a salt per user, not a shared one.",
  "Thorough audit. Severity ratings were well justified; consider testing with a screen reader next time.",
  "Correct and well tested. The complexity write-up mixed up amortised and worst case in one place.",
  "Solid 3NF model. The fines table should reference loans, not members, to keep history accurate.",
  "Nice work. The threshold is a bit aggressive for clay soils; mention that in the report.",
  "Meets all requirements. Tidy up commit messages before the next submission.",
  "Missing the README section on running tests, otherwise strong.",
];

function seededSubmissions(): Submission[] {
  const out: Seeded[] = [];
  const pastAssignments = assignments.filter((a) => new Date(a.deadline).getTime() < Date.now());
  const students = year2;
  let k = 0;
  for (const a of pastAssignments) {
    // Roughly 80% of students submit; everyone gets graded except a few.
    students.forEach((sid, i) => {
      const skip = (i * 7 + k) % 6 === 0 && sid !== DEMO_STUDENT_ID;
      if (skip) return;
      const base = 0.55 + ((i * 13 + k * 5) % 40) / 100; // 0.55 .. 0.94
      const grade = Math.round(a.maxPoints * base);
      const graded = (i + k) % 7 !== 3;
      out.push({
        assignmentId: a.id,
        studentId: sid,
        fileName: `${a.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 28)}-${sid.replace("u-student-", "s")}.zip`,
        fileSize: 120_000 + ((i * 97 + k * 31) % 900) * 1000,
        hoursBeforeDeadline: 2 + ((i * 11 + k * 3) % 70),
        textAnswer: answers[(i + k) % answers.length],
        grade: graded ? grade : undefined,
        feedback: graded ? feedbacks[(i * 3 + k) % feedbacks.length] : undefined,
      });
      k++;
    });
  }
  // Some early submissions on assignments that are still open (waiting for grades).
  const early: Array<[string, string, string, number]> = [
    ["a-web-3", "u-student-2", "audit-irembo.pdf", 1_840_000],
    ["a-web-3", "u-student-3", "wcag-report.docx", 920_000],
    ["a-web-3", "u-student-6", "a11y-findings.zip", 2_310_000],
    ["a-web-3", "u-student-9", "irembo-audit-v2.pdf", 1_120_000],
    ["a-dsa-2", "u-student-4", "kigali-graph.zip", 310_000],
    ["a-dsa-2", "u-student-8", "bus-routes-dijkstra.zip", 288_000],
  ];
  early.forEach(([aid, sid, fileName, fileSize], i) => {
    out.push({ assignmentId: aid, studentId: sid, fileName, fileSize, hoursBeforeDeadline: 20 + i * 9, textAnswer: answers[(i + 2) % answers.length] });
  });

  // Demo student also has one upcoming assignment already submitted (not yet graded).
  out.push({
    assignmentId: "a-emb-1",
    studentId: DEMO_STUDENT_ID,
    fileName: "soil-monitor-sketch.ino.zip",
    fileSize: 48_200,
    hoursBeforeDeadline: 30,
    textAnswer: answers[5],
  });

  return out.map((s, i) => {
    const a = assignments.find((x) => x.id === s.assignmentId)!;
    const submittedAt = new Date(new Date(a.deadline).getTime() - s.hoursBeforeDeadline * HOUR);
    const gradedAt = s.grade !== undefined ? new Date(new Date(a.deadline).getTime() + (20 + (i % 30)) * HOUR) : undefined;
    return {
      id: `s-${i + 1}`,
      assignmentId: s.assignmentId,
      studentId: s.studentId,
      fileName: s.fileName,
      fileSize: s.fileSize,
      textAnswer: s.textAnswer,
      submittedAt: submittedAt.toISOString(),
      grade: s.grade,
      feedback: s.feedback,
      gradedAt: gradedAt?.toISOString(),
    };
  });
}

export function buildSeed(): DataSet {
  return {
    version: DATA_VERSION,
    users,
    courses,
    assignments,
    submissions: seededSubmissions(),
  };
}
