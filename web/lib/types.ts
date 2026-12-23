export type Role = "STUDENT" | "INSTRUCTOR";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Year group for students, e.g. "Year 2"; department for instructors. */
  group: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  instructorId: string;
  term: string;
  /** Tailwind-friendly accent token used for course chips. */
  hue: "pine" | "marigold" | "clay" | "sky" | "plum" | "moss";
  studentIds: string[];
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  /** ISO datetime of the deadline. */
  deadline: string;
  maxPoints: number;
  createdBy: string;
  createdAt: string;
  /** Optional name of a brief file attached by the instructor. */
  attachmentName?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  fileName: string;
  fileSize: number;
  textAnswer: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
  gradedAt?: string;
}

export interface DataSet {
  version: number;
  users: User[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
}

export interface Session {
  userId: string;
}
