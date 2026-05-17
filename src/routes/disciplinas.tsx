import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { type Subject, uid, useSubjects, useTasks } from "@/lib/storage";

export const Route = createFileRoute("/disciplinas")({
  head: () => ({
    meta: [
      { title: "Disciplinas — Studyflow" },
      { name: "description", content: "Cadastre e organize suas disciplinas do semestre." },
    ],
  }),
  component: SubjectsPage,
});

const PALETTE = [
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

function SubjectsPage() {
  const [subjects, setSubjects] = useSubjects();
  const [tasks] = useTasks();
  const [name, setName] = useState("");
  const [professor, setProfessor] = useState("");
  const [color, setColor] = useState(PALETTE[0]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const subject: Subject = {
      id: uid(),
      name: name.trim(),
      professor: professor.trim() || undefined,
      color,
    };
    setSubjects((prev) => [...prev, subject]);
    setName("");
    setProfessor("");
  };

  const remove = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Disciplinas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cadastre as disciplinas do semestre para vincular às suas tarefas.
        </p>
      </header>

      <form
        onSubmit={add}
        className="mt-6 grid gap-3 rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] sm:grid-cols-[1fr_1fr_auto_auto]"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome da disciplina"
          className="rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          required
        />
        <input
          value={professor}
          onChange={(e) => setProfessor(e.target.value)}
          placeholder="Professor (opcional)"
          className="rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <div className="flex items-center gap-1.5">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Cor ${c}`}
              className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: c,
                borderColor: color === c ? "var(--color-foreground)" : "transparent",
              }}
            />
          ))}
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Adicionar
        </button>
      </form>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.length === 0 && (
          <li className="col-span-full rounded-2xl border border-dashed bg-card/50 p-10 text-center text-sm text-muted-foreground">
            Nenhuma disciplina ainda.
          </li>
        )}
        {subjects.map((s) => {
          const count = tasks.filter((t) => t.subjectId === s.id).length;
          const open = tasks.filter((t) => t.subjectId === s.id && t.status !== "done").length;
          return (
            <li
              key={s.id}
              className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:shadow-[var(--shadow-elevated)]"
            >
              <span
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: s.color }}
              />
              <div className="flex items-start justify-between">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${s.color}1f`, color: s.color }}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <button
                  onClick={() => remove(s.id)}
                  aria-label="Remover"
                  className="rounded-md p-1.5 text-muted-foreground opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{s.name}</h3>
              {s.professor && (
                <p className="mt-0.5 text-xs text-muted-foreground">{s.professor}</p>
              )}
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                <span className="text-muted-foreground">
                  {count} {count === 1 ? "tarefa" : "tarefas"}
                </span>
                <span className="font-medium text-foreground">{open} em aberto</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
