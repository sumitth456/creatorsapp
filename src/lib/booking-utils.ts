export function minutesUntil(startsAt: string, now = Date.now()) {
  return Math.round((Date.parse(startsAt) - now) / 60_000);
}

export function callPhase(startsAt: string, durationMin: number, now = Date.now()) {
  const start = Date.parse(startsAt);
  const end = start + durationMin * 60_000;
  if (now >= end) return "ended" as const;
  if (now >= start) return "live" as const;
  if (now >= start - 10 * 60_000) return "soon" as const;
  return "upcoming" as const;
}

export function respondByLabel(createdAt: string, startsAt: string, now = Date.now()) {
  const expire = Math.min(Date.parse(createdAt) + 48 * 3_600_000, Date.parse(startsAt) - 2 * 3_600_000);
  const hours = Math.max(0, Math.round((expire - now) / 3_600_000));
  return "Respond in " + hours + "h";
}

export function greetingFor(name: string, now = new Date()) {
  const hour = now.getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return "Good " + part + ", " + name;
}

export function formatSlot(startsAt: string, durationMin: number, timeZone: string) {
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + durationMin * 60_000);
  const day = new Intl.DateTimeFormat("en-IN", { weekday: "short", month: "short", day: "numeric", timeZone }).format(start);
  const startTime = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone }).format(start);
  const endTime = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone }).format(end);
  return day + " · " + startTime + " – " + endTime;
}
