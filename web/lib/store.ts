"use client";

import { useSyncExternalStore } from "react";
import { buildSeed, DATA_VERSION } from "./seed";
import type { Assignment, DataSet, Role, Session, Submission } from "./types";

const DATA_KEY = "educanvas.data.v" + DATA_VERSION;
const SESSION_KEY = "educanvas.session";

type State = { data: DataSet; session: Session | null; ready: boolean };

const listeners = new Set<() => void>();
let state: State = { data: emptyData(), session: null, ready: false };
let loaded = false;

function emptyData(): DataSet {
  return { version: DATA_VERSION, users: [], courses: [], assignments: [], submissions: [] };
}

function emit() {
  for (const l of listeners) l();
}

function persist() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(state.data));
    if (state.session) localStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage may be unavailable (private mode); keep running in memory.
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  let data: DataSet | null = null;
  let session: Session | null = null;
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DataSet;
      if (parsed && parsed.version === DATA_VERSION && Array.isArray(parsed.users)) data = parsed;
    }
    const s = localStorage.getItem(SESSION_KEY);
    if (s) session = JSON.parse(s) as Session;
  } catch {
    data = null;
  }
  if (!data) {
    data = buildSeed();
  }
  if (session && !data.users.some((u) => u.id === session!.userId)) session = null;
  state = { data, session, ready: true };
  persist();
  emit();
}

function setData(mutate: (d: DataSet) => DataSet) {
  state = { ...state, data: mutate(state.data) };
  persist();
  emit();
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export const store = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    load();
    return () => listeners.delete(cb);
  },
  get(): State {
    return state;
  },
  getServer(): State {
    return SERVER_STATE;
  },

  login(role: Role, email?: string) {
    load();
    const trimmed = email?.trim().toLowerCase();
    const byEmail = trimmed ? state.data.users.find((u) => u.email.toLowerCase() === trimmed && u.role === role) : undefined;
    const user = byEmail ?? state.data.users.find((u) => u.role === role)!;
    state = { ...state, session: { userId: user.id } };
    persist();
    emit();
    return user;
  },
  logout() {
    state = { ...state, session: null };
    persist();
    emit();
  },

  createAssignment(input: Omit<Assignment, "id" | "createdAt">) {
    const a: Assignment = { ...input, id: uid("a"), createdAt: new Date().toISOString() };
    setData((d) => ({ ...d, assignments: [a, ...d.assignments] }));
    return a;
  },
  updateAssignment(id: string, patch: Partial<Omit<Assignment, "id">>) {
    setData((d) => ({ ...d, assignments: d.assignments.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
  },
  deleteAssignment(id: string) {
    setData((d) => ({
      ...d,
      assignments: d.assignments.filter((a) => a.id !== id),
      submissions: d.submissions.filter((s) => s.assignmentId !== id),
    }));
  },

  submit(input: { assignmentId: string; studentId: string; fileName: string; fileSize: number; textAnswer: string }) {
    const s: Submission = { ...input, id: uid("s"), submittedAt: new Date().toISOString() };
    setData((d) => ({
      ...d,
      // One submission per student per assignment, matching the original system.
      submissions: [s, ...d.submissions.filter((x) => !(x.assignmentId === input.assignmentId && x.studentId === input.studentId))],
    }));
    return s;
  },
  deleteSubmission(id: string) {
    setData((d) => ({ ...d, submissions: d.submissions.filter((s) => s.id !== id) }));
  },
  grade(id: string, grade: number, feedback: string) {
    setData((d) => ({
      ...d,
      submissions: d.submissions.map((s) => (s.id === id ? { ...s, grade, feedback, gradedAt: new Date().toISOString() } : s)),
    }));
  },

  resetDemo() {
    state = { ...state, data: buildSeed() };
    persist();
    emit();
  },
};

const SERVER_STATE: State = { data: emptyData(), session: null, ready: false };

export function useStore(): State {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}
