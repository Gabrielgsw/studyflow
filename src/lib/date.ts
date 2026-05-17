export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function formatDateLong(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

export function daysUntil(iso: string) {
  const due = new Date(iso);
  const now = new Date();
  due.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function deadlineLabel(iso: string) {
  const d = daysUntil(iso);
  if (d < 0) return `Atrasado ${Math.abs(d)}d`;
  if (d === 0) return "Hoje";
  if (d === 1) return "Amanhã";
  if (d < 7) return `Em ${d} dias`;
  return formatDate(iso);
}

export function deadlineTone(iso: string): "destructive" | "warning" | "muted" | "success" {
  const d = daysUntil(iso);
  if (d < 0) return "destructive";
  if (d <= 1) return "warning";
  if (d <= 5) return "muted";
  return "success";
}
