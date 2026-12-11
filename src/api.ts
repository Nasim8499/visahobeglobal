export interface ServerApplication {
  tracking_id: string;
  country_id: string;
  country_name: string;
  full_name: string;
  email: string;
  purpose: string;
  status: string;
  total: number | string;
  travellers?: number;
  arrival?: string | null;
  departure?: string | null;
  option?: string;
  speed?: string;
  created_at: string;
}
export interface ServerEvent { stage: string; note?: string; created_at: string }
export interface LiveStats { applications: number; countries: number; last7: number; purposes: Record<string, number> }

const TIMEOUT = 9000;

async function call<T>(path: string, init?: RequestInit): Promise<T | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const r = await fetch(path, {
      ...init,
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.ok === false) return null;
    return j as T;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export const api = {
  async createApplication(p: {
    countryId: string; countryName: string; fullName: string; email: string; phone?: string;
    passportNo: string; nationality?: string; purpose: string; arrival?: string; departure?: string;
    travellers: number; option: string; speed: string; total: number;
  }) {
    return call<{ tracking_id: string; status: string; created_at: string }>("/api/applications", {
      method: "POST",
      body: JSON.stringify(p),
    });
  },
  async track(tracking: string) {
    return call<{ application: ServerApplication; events: ServerEvent[] }>(
      `/api/applications?tracking=${encodeURIComponent(tracking)}`
    );
  },
  async byEmail(email: string) {
    return call<{ applications: ServerApplication[] }>(`/api/applications?email=${encodeURIComponent(email)}`);
  },
  async stats() {
    return call<LiveStats>("/api/stats");
  },
};
