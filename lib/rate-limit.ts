// Best-effort per-IP limit. The map lives in one server instance, so this slows a naive script
// rather than guaranteeing anything. Refused calls are not counted, so a blocked visitor's window drains.
export function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    if (hits.size > 5000) hits.clear();
    const over = recent.length >= max;
    if (!over) recent.push(now);
    hits.set(ip, recent);
    return over;
  };
}
export const ipOf = (req: Request) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
