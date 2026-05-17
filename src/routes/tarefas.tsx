import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import {
  type Priority,
  type Task,
  type TaskStatus,
  uid,
  useSubjects,
  useTasks,
} from "@/lib/storage";
import { deadlineLabel, deadlineTone } from "@/lib/date";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tarefas")({
  head: () => ({
    meta: [
      { title: "Tarefas — Studyflow" },
      { name: "description", content: "Gerencie tarefas, trabalhos e prazos acadêmicos." },
    ],
  }),
  component: TasksPage,
});

const toneClass: Record<string, string> = {
  destructive: "bg-destructive/10 text-destructive border-destructive/20",
  warning: "bg-warning/15 text-[oklch(0.45_0.12_75)] border-warning/30",
  muted: "bg-muted text-muted-foreground border-border",
  success: "bg-success/10 text-success border-success/20",
};

const priorityLabel: Record<Priority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};
const priorityClass: Record<Priority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-primary-soft text-primary",
  high: "bg-destructive/10 text-destructive",
};

type Filter = "all" | "open" | "done" | "overdue";

function TasksPage() {
  const [tasks, setTasks] = useTasks();
  const [subjects] = useSubjects();
  const [filter, setFilter] = useState<Filter>("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const list = tasks.filter((t) => {
      if (filter === "open") return t.status !== "done";
      if (filter === "done") return t.status === "done";
      if (filter === "overdue")
        return t.status !== "done" && new Date(t.dueDate) < today;
      return true;
    });
    return list.sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    );
  }, [tasks, filter]);

  const toggleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "done" ? ("todo" as TaskStatus) : ("done" as TaskStatus) }
          : t,
      ),
    );
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addTask = (task: Omit<Task, "id" | "createdAt" | "status">) => {
    setTasks((prev) => [
      ...prev,
      { ...task, id: uid(), createdAt: new Date().toISOString(), status: "todo" },
    ]);
    setShowForm(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Tarefas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe trabalhos, listas e provas com seus respectivos prazos.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:opacity-90"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Cancelar" : "Nova tarefa"}
        </button>
      </header>

      {showForm && (
        <div className="mt-6 rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)]">
          <TaskForm onSubmit={addTask} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", "open", "overdue", "done"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              filter === f
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {f === "all" && "Todas"}
            {f === "open" && "Abertas"}
            {f === "overdue" && "Atrasadas"}
            {f === "done" && "Concluídas"}
          </button>
        ))}
      </div>

      <ul className="mt-4 space-y-2">
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed bg-card/50 p-10 text-center text-sm text-muted-foreground">
            Nenhuma tarefa neste filtro.
          </li>
        )}
        {filtered.map((t) => {
          const subject = subjects.find((s) => s.id === t.subjectId);
          const tone = deadlineTone(t.dueDate);
          const done = t.status === "done";
          return (
            <li
              key={t.id}
              className={cn(
                "group flex items-center gap-4 rounded-xl border bg-card p-4 transition-all hover:shadow-[var(--shadow-soft)]",
                done && "opacity-60",
              )}
            >
              <button
                onClick={() => toggleStatus(t.id)}
                aria-label="Alternar status"
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  done
                    ? "border-success bg-success text-success-foreground"
                    : "border-muted-foreground/40 hover:border-primary",
                )}
              >
                {done && <Check className="h-3.5 w-3.5" />}
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "truncate text-sm font-medium",
                    done && "line-through",
                  )}
                >
                  {t.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {subject && (
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: subject.color }}
                      />
                      {subject.name}
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                      priorityClass[t.priority],
                    )}
                  >
                    {priorityLabel[t.priority]}
                  </span>
                </div>
              </div>

              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium",
                  toneClass[tone],
                )}
              >
                {deadlineLabel(t.dueDate)}
              </span>

              <button
                onClick={() => removeTask(t.id)}
                aria-label="Remover"
                className="rounded-md p-2 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TaskForm({
  onSubmit,
}: {
  onSubmit: (t: Omit<Task, "id" | "createdAt" | "status">) => void;
}) {
  const [subjects] = useSubjects();
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [priority, setPriority] = useState<Priority>("medium");
  const [notes, setNotes] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      notes: notes.trim() || undefined,
      subjectId: subjectId || undefined,
      dueDate: new Date(dueDate + "T23:59:00").toISOString(),
      priority,
    });
    setTitle("");
    setNotes("");
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="text-xs font-medium text-muted-foreground">Título</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex.: Lista de Cálculo - Capítulo 4"
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          required
        />
      </label>

      <label>
        <span className="text-xs font-medium text-muted-foreground">Disciplina</span>
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value="">— Nenhuma —</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="text-xs font-medium text-muted-foreground">Prazo</span>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          required
        />
      </label>

      <label>
        <span className="text-xs font-medium text-muted-foreground">Prioridade</span>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value="low">Baixa</option>
          <option value="medium">Média</option>
          <option value="high">Alta</option>
        </select>
      </label>

      <label className="sm:col-span-2">
        <span className="text-xs font-medium text-muted-foreground">Notas (opcional)</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder="Detalhes, links, capítulos…"
        />
      </label>

      <div className="sm:col-span-2">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Adicionar tarefa
        </button>
      </div>
    </form>
  );
}
