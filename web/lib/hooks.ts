"use client";

import { useStore } from "./store";
import type { DataSet, User } from "./types";

export function useCurrentUser(): { ready: boolean; user: User | null; data: DataSet } {
  const { data, session, ready } = useStore();
  const user = session ? (data.users.find((u) => u.id === session.userId) ?? null) : null;
  return { ready, user, data };
}
