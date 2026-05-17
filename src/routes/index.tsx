import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  TrendingUp,
} from "lucide-react";
import { useSessions, useSubjects, useTasks } from "@/lib/storage";
import { deadlineLabel, deadlineTone, formatDateLong } from "@/lib/date";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Studyflow" },
      {
        name: "description",
        content: "Visão geral dos seus estudos: prazos, disciplinas e tempo de foco.",
      },
    ],
  }),
  component: Dashboard,
});

const toneClass: Record<string, string> = {
  destructive: "bg-destructive/10 text-destructive border-destructive/20",
  warning: "bg-warning/15 text-[oklch(0.45_0.12_75)] border-warning/30",
  muted: "bg-muted text-muted-foreground border-border",
  success: "bg-success/10 text-success border-success/20",
};

function Dashboard() {
  const [tasks] = useTasks();
  const [subjects] = useSubjects();
  const [sessions] = useSessions();

  const today = new Date();
  const greeting = useMemo(() => {
    const h = today.getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }, [today]);

  const openTasks = tasks.filter((t) => t.status !== "done");
  const overdue = openTasks.filter((t) => new Date(t.dueDate) < new Date(today.toDateString()));
  const completedThisWeek = tasks.filter((t) => {
    if (t.status !== "done") return false;
    const d = new Date(t.dueDate);
    const diff = (today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }).length;

  const upcoming = [...openTasks]
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMin, 0);
  const hoursStudied = (totalMinutes / 60).toFixed(1);

  const subjectStats = subjects.map((s) => {
    const total = tasks.filter((t) => t.subjectId === s.id).length;
    const done = tasks.filter((t) => t.subjectId === s.id && t.status === "done").length;
    return { ...s, total, done, progress: total ? Math.round((done / total) * 100) : 0 };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{formatDateLong(today.toISOString())}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            {greeting}, estudante 👋
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Você tem <span className="font-medium text-foreground">{openTasks.length}</span> tarefas
            abertas e <span className="font-medium text-foreground">{overdue.length}</span> em
            atraso.
          </p>
        </div>
        <Link
          to="/tarefas"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:opacity-90"
        >
          Adicionar tarefa <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Tarefas abertas"
          value={openTasks.length}
          icon={<Circle className="h-4 w-4" />}
          accent="text-primary"
        />
        <StatCard
          label="Em atraso"
          value={overdue.length}
          icon={<Flame className="h-4 w-4" />}
          accent="text-destructive"
        />
        <StatCard
          label="Concluídas (7d)"
          value={completedThisWeek}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="text-success"
        />
        <StatCard
          label="Horas estudadas"
          value={hoursStudied}
          suffix="h"
          icon={<Clock className="h-4 w-4" />}
          accent="text-[oklch(0.55_0.15_258)]"
        />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)] lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Próximos prazos</h2>
              <p className="text-xs text-muted-foreground">
                As 5 entregas mais próximas das suas disciplinas
              </p>
            </div>
            <CalendarClock className="h-5 w-5 text-muted-foreground" />
          </div>

          <ul className="mt-5 divide-y">
            {upcoming.length === 0 && (
              <li className="py-8 text-center text-sm text-muted-foreground">
                Tudo em dia! Aproveite para revisar conteúdos.
              </li>
            )}
            {upcoming.map((t) => {
              const subject = subjects.find((s) => s.id === t.subjectId);
              const tone = deadlineTone(t.dueDate);
              return (
                <li key={t.id} className="flex items-center gap-4 py-3">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: subject?.color ?? "#94a3b8" }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {subject?.name ?? "Sem disciplina"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-medium",
                      toneClass[tone],
                    )}
                  >
                    {deadlineLabel(t.dueDate)}
                  </span>
                </li>
              );
            })}
          </ul>

          <Link
            to="/tarefas"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Ver todas <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Progresso</h2>
              <p className="text-xs text-muted-foreground">Por disciplina</p>
            </div>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </div>

          <ul className="mt-5 space-y-4">
            {subjectStats.length === 0 && (
              <li className="text-sm text-muted-foreground">
                Adicione disciplinas para ver o progresso.
              </li>
            )}
            {subjectStats.map((s) => (
              <li key={s.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {s.done}/{s.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${s.progress}%`,
                      backgroundColor: s.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  suffix,
  icon,
  accent,
}: {
  label: string;
  value: number | string;
  suffix?: string;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <span className={cn("rounded-md bg-muted p-1.5", accent)}>{icon}</span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold">
        {value}
        {suffix && <span className="ml-1 text-base text-muted-foreground">{suffix}</span>}
      </p>
    </div>
  );
}
