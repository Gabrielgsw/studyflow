import { useEffect, useState, useCallback } from "react";

export type Subject = {
  id: string;
  name: string;
  color: string;
  professor?: string;
};

export type Priority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  notes?: string;
  subjectId?: string;
  dueDate: string; // ISO
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
};

export type StudySession = {
  id: string;
  subjectId?: string;
  durationMin: number;
  date: string; // ISO
};

const KEYS = {
  subjects: "study.subjects.v1",
  tasks: "study.tasks.v1",
  sessions: "study.sessions.v1",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("study-storage", { detail: { key } }));
}

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setValue(read<T>(key, fallback));
    setHydrated(true);
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.key === key) setValue(read<T>(key, fallback));
    };
    window.addEventListener("study-storage", handler);
    return () => window.removeEventListener("study-storage", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        write(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, update, hydrated] as const;
}

const SEED_SUBJECTS: Subject[] = [
  { id: "s1", name: "Cálculo I", color: "#3b82f6", professor: "Prof. Lima" },
  { id: "s2", name: "Algoritmos", color: "#8b5cf6", professor: "Profa. Souza" },
  { id: "s3", name: "Física", color: "#f59e0b", professor: "Prof. Alves" },
];

const today = new Date();
const addDays = (d: number) => {
  const x = new Date(today);
  x.setDate(x.getDate() + d);
  return x.toISOString();
};

const SEED_TASKS: Task[] = [
  {
    id: "t1",
    title: "Lista 3 — Derivadas",
    subjectId: "s1",
    dueDate: addDays(2),
    priority: "high",
    status: "todo",
    notes: "Entregar pelo Moodle",
    createdAt: today.toISOString(),
  },
  {
    id: "t2",
    title: "Trabalho de Grafos",
    subjectId: "s2",
    dueDate: addDays(5),
    priority: "medium",
    status: "in_progress",
    createdAt: today.toISOString(),
  },
  {
    id: "t3",
    title: "Relatório de laboratório",
    subjectId: "s3",
    dueDate: addDays(-1),
    priority: "high",
    status: "todo",
    createdAt: today.toISOString(),
  },
  {
    id: "t4",
    title: "Revisar limites",
    subjectId: "s1",
    dueDate: addDays(7),
    priority: "low",
    status: "todo",
    createdAt: today.toISOString(),
  },
];

const SEED_SESSIONS: StudySession[] = [
  { id: "ss1", subjectId: "s1", durationMin: 45, date: addDays(-1) },
  { id: "ss2", subjectId: "s2", durationMin: 60, date: addDays(-1) },
  { id: "ss3", subjectId: "s3", durationMin: 30, date: addDays(0) },
];

export function useSubjects() {
  return useStored<Subject[]>(KEYS.subjects, SEED_SUBJECTS);
}
export function useTasks() {
  return useStored<Task[]>(KEYS.tasks, SEED_TASKS);
}
export function useSessions() {
  return useStored<StudySession[]>(KEYS.sessions, SEED_SESSIONS);
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
