import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { uid, useSessions, useSubjects } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/foco")({
  head: () => ({
    meta: [
      { title: "Foco — Studyflow" },
      { name: "description", content: "Timer Pomodoro para sessões de estudo focadas." },
    ],
  }),
  component: FocusPage,
});

const PRESETS = [
  { label: "Foco", minutes: 25 },
  { label: "Longo", minutes: 50 },
  { label: "Pausa", minutes: 5 },
];

function FocusPage() {
  const [subjects] = useSubjects();
  const [sessions, setSessions] = useSessions();
  const [minutes, setMinutes] = useState(25);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          setSessions((prev) => [
            ...prev,
            {
              id: uid(),
              subjectId: subjectId || undefined,
              durationMin: minutes,
              date: new Date().toISOString(),
            },
          ]);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, minutes, subjectId, setSessions]);

  const setPreset = (m: number) => {
    setMinutes(m);
    setRemaining(m * 60);
    setRunning(false);
  };

  const reset = () => {
    setRunning(false);
    setRemaining(minutes * 60);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const progress = 1 - remaining / (minutes * 60);

  const today = new Date().toDateString();
  const todaySessions = sessions.filter((s) => new Date(s.date).toDateString() === today);
  const todayMinutes = todaySessions.reduce((a, s) => a + s.durationMin, 0);

  const recent = useMemo(
    () =>
      [...sessions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 6),
    [sessions],
  );

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * (1 - progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Modo Foco</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sessões curtas e consistentes aumentam sua retenção e produtividade.
        </p>
      </header>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative flex flex-col items-center justify-center rounded-2xl border bg-card p-8 shadow-[var(--shadow-soft)]">
          <div className="flex gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setPreset(p.minutes)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  minutes === p.minutes
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label} · {p.minutes}min
              </button>
            ))}
          </div>

          <div className="relative mt-8">
            <svg width="280" height="280" viewBox="0 0 280 280" className="-rotate-90">
              <circle
                cx="140"
                cy="140"
                r={radius}
                fill="none"
                stroke="var(--color-muted)"
                strokeWidth="10"
              />
              <circle
                cx="140"
                cy="140"
                r={radius}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dash}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-6xl font-semibold tabular-nums tracking-tight">
                {mm}:{ss}
              </span>
              <span className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                {running ? "Focando" : "Pronto"}
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elevated)] transition-all hover:opacity-90"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? "Pausar" : "Iniciar"}
            </button>
            <button
              onClick={reset}
              className="inline-flex h-12 items-center gap-2 rounded-full border bg-card px-5 text-sm font-medium hover:bg-muted"
            >
              <RotateCcw className="h-4 w-4" /> Resetar
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm">
            <label className="text-muted-foreground">Disciplina:</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="rounded-md border bg-background px-2 py-1 text-sm outline-none focus:border-primary"
            >
              <option value="">— Nenhuma —</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Hoje</h2>
              <Timer className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="mt-4 font-display text-4xl font-semibold">
              {todayMinutes}
              <span className="ml-1 text-base text-muted-foreground">min</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {todaySessions.length}{" "}
              {todaySessions.length === 1 ? "sessão concluída" : "sessões concluídas"}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-lg font-semibold">Sessões recentes</h2>
            <ul className="mt-4 space-y-3">
              {recent.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  Inicie sua primeira sessão de foco.
                </li>
              )}
              {recent.map((s) => {
                const subj = subjects.find((sb) => sb.id === s.subjectId);
                return (
                  <li
                    key={s.id}
                    className="flex items-center gap-3 border-b pb-3 last:border-b-0 last:pb-0"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: subj?.color ?? "#94a3b8" }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {subj?.name ?? "Estudo livre"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(s.date).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">{s.durationMin}m</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
