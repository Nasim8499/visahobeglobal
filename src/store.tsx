import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { COUNTRIES, CURRENCIES, MAX_FEE, PASSPORTS, speedOf, typeGroup, type Country, type Currency, type Passport, type Speed, type TypeGroup } from "./data";

// ---------- types ----------
export interface DocState { ready: boolean; file?: string }
export interface Draft {
  step: number;
  option: "single" | "multiple";
  speed: "standard" | "express";
  travelers: number;
  firstName: string; lastName: string; email: string; phone: string; dob: string; gender: string;
  nationality: string; passportNo: string; passportIssue: string; passportExpiry: string;
  arrival: string; departure: string; purpose: string;
  docs: Record<string, DocState>;
  agree: boolean;
  updatedAt: number;
}
export interface Application {
  id: string; countryId: string; createdAt: number; total: number; travelers: number;
  name: string; email: string; method: string; speed: string; arrival: string; departure: string; option: string;
}
export type InfoKey = "visas" | "tools" | "company" | "help" | "terms" | "privacy" | "sources" | "cookies";
export type SheetKey = "drawer" | "filter" | "ai" | "profile" | "passport";
export type Layer =
  | { uid: number; kind: "page"; page: "country"; countryId: string; origin: string }
  | { uid: number; kind: "page"; page: "apply"; countryId: string; purpose?: string }
  | { uid: number; kind: "page"; page: "chat" }
  | { uid: number; kind: "page"; page: "work" }
  | { uid: number; kind: "page"; page: "info"; key: InfoKey }
  | { uid: number; kind: "page"; page: "track"; appId?: string }
  | { uid: number; kind: "sheet"; sheet: SheetKey };
type NewLayer =
  | { kind: "page"; page: "country"; countryId: string; origin: string }
  | { kind: "page"; page: "apply"; countryId: string; purpose?: string }
  | { kind: "page"; page: "chat" }
  | { kind: "page"; page: "work" }
  | { kind: "page"; page: "info"; key: InfoKey }
  | { kind: "page"; page: "track"; appId?: string }
  | { kind: "sheet"; sheet: SheetKey };

export interface Filters {
  types: TypeGroup[];
  maxFee: number;
  speed: Speed;
  zeroOnly: boolean;
  sort: "recommended" | "name" | "fee-asc" | "fee-desc" | "validity" | "fastest";
}
export const DEFAULT_FILTERS: Filters = { types: [], maxFee: MAX_FEE, speed: "any", zeroOnly: false, sort: "recommended" };
export type Tab = "explore" | "saved" | "apps";
export interface Cookies { necessary: true; analytics: boolean; marketing: boolean; personalization: boolean }
export interface User { name: string; email: string }

// ---------- helpers ----------
function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem("visahobe:" + key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem("visahobe:" + key, JSON.stringify(v)); } catch { /* ignore */ }
  }, [key, v]);
  return [v, setV] as const;
}

export function applyFilters(list: Country[], q: string, f: Filters, factor: number, passportIso: string) {
  const s = q.trim().toLowerCase();
  let out = list.filter((c) => c.iso !== passportIso);
  if (s) out = out.filter((c) => c.name.toLowerCase().includes(s) || c.type.toLowerCase().includes(s) || typeGroup(c.type).toLowerCase().includes(s) || c.region.toLowerCase().includes(s));
  if (f.types.length) out = out.filter((c) => f.types.includes(typeGroup(c.type)));
  if (f.maxFee < MAX_FEE) out = out.filter((c) => Math.round(c.fee * factor) <= f.maxFee);
  if (f.speed !== "any") out = out.filter((c) => speedOf(c) === f.speed);
  if (f.zeroOnly) out = out.filter((c) => c.fee === 0);
  const sorted = [...out];
  switch (f.sort) {
    case "name": sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
    case "fee-asc": sorted.sort((a, b) => a.fee - b.fee); break;
    case "fee-desc": sorted.sort((a, b) => b.fee - a.fee); break;
    case "validity": sorted.sort((a, b) => b.validityDays - a.validityDays); break;
    case "fastest": sorted.sort((a, b) => a.pMax - b.pMax || a.pMin - b.pMin); break;
  }
  return sorted;
}

export function filterCount(f: Filters) {
  return f.types.length + (f.maxFee < MAX_FEE ? 1 : 0) + (f.speed !== "any" ? 1 : 0) + (f.zeroOnly ? 1 : 0) + (f.sort !== "recommended" ? 1 : 0);
}

// ---------- context ----------
interface Store {
  currency: Currency; setCurrency: (c: string) => void; ratesLive: boolean;
  passport: Passport; setPassport: (id: string) => void;
  fmt: (bdt: number, opts?: { raw?: boolean }) => string;
  saved: string[]; toggleSaved: (id: string) => void;
  drafts: Record<string, Draft>; saveDraft: (id: string, d: Draft) => void; clearDraft: (id: string) => void;
  apps: Application[]; addApp: (a: Application) => void;
  cookies: Cookies; setCookies: (c: Cookies) => void;
  user: User | null; setUser: (u: User | null) => void;
  query: string; setQuery: (q: string) => void;
  filters: Filters; setFilters: (f: Filters) => void;
  tab: Tab; setTab: (t: Tab) => void;
  layers: Layer[]; push: (l: NewLayer) => void; pop: () => void; replace: (l: NewLayer) => void; resetNav: () => void;
  theme: "light" | "dark"; setTheme: (t: "light" | "dark") => void; toggleTheme: () => void;
  toast: string | null; showToast: (m: string) => void;
  now: number;
}
const Ctx = createContext<Store>(null!);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currencyCode, setCurrencyCode] = usePersisted("currency", "BDT");
  const [rates, setRates] = useState<Record<string, number>>({});
  const [ratesLive, setRatesLive] = useState(false);
  const [passportId, setPassportId] = usePersisted("passport", "bd");
  const [saved, setSaved] = usePersisted<string[]>("saved", []);
  const [drafts, setDrafts] = usePersisted<Record<string, Draft>>("drafts", {});
  const [apps, setApps] = usePersisted<Application[]>("apps", []);
  const [cookies, setCookies] = usePersisted<Cookies>("cookies", { necessary: true, analytics: true, marketing: false, personalization: true });
  const [user, setUser] = usePersisted<User | null>("user", null);
  const [theme, setThemeState] = usePersisted<"light" | "dark">("theme", "light");
  const setTheme = useCallback((t: "light" | "dark") => setThemeState(t), [setThemeState]);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === "dark" ? "light" : "dark")), [setThemeState]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [tab, setTab] = useState<Tab>("explore");
  const [layers, setLayers] = useState<Layer[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const uid = useRef(1);
  const progFlag = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);

  // live exchange rates (falls back to built-in indicative rates)
  useEffect(() => {
    const ctl = new AbortController();
    fetch("https://open.er-api.com/v6/latest/BDT", { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => { if (j && j.rates) { setRates(j.rates); setRatesLive(true); } })
      .catch(() => {});
    return () => ctl.abort();
  }, []);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(t); }, []);

  const currency = useMemo(() => {
    const base = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
    return rates[base.code] ? { ...base, rate: rates[base.code] } : base;
  }, [currencyCode, rates]);
  const passport = PASSPORTS.find((p) => p.id === passportId) || PASSPORTS[0];

  const fmt = useCallback((bdt: number) => {
    const v = bdt * currency.rate;
    if (currency.code === "BDT") return "৳" + Math.round(v).toLocaleString("en-US");
    const dec = currency.code === "JPY" || v >= 1000 ? 0 : 2;
    return currency.symbol + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }, [currency]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setSaved((s) => {
      const has = s.includes(id);
      return has ? s.filter((x) => x !== id) : [...s, id];
    });
  }, [setSaved]);

  // navigation (stack of pages & sheets, synced with browser history)
  const push = useCallback((l: NewLayer) => {
    setLayers((s) => [...s, { ...l, uid: uid.current++ } as Layer]);
    try { window.history.pushState({ vh: true }, ""); } catch { /* ignore */ }
  }, []);
  const pop = useCallback(() => {
    setLayers((s) => s.slice(0, -1));
    progFlag.current = true;
    try { window.history.back(); } catch { progFlag.current = false; }
  }, []);
  const replace = useCallback((l: NewLayer) => {
    setLayers((s) => [...s.slice(0, -1), { ...l, uid: uid.current++ } as Layer]);
  }, []);
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const resetNav = useCallback(() => {
    const n = layersRef.current.length;
    setLayers([]);
    if (n > 0) { progFlag.current = true; try { window.history.go(-n); } catch { progFlag.current = false; } }
  }, []);
  useEffect(() => {
    const onPop = () => {
      if (progFlag.current) { progFlag.current = false; return; }
      setLayers((s) => s.slice(0, -1));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const value: Store = {
    currency, setCurrency: setCurrencyCode, ratesLive,
    passport, setPassport: setPassportId,
    fmt, saved, toggleSaved,
    drafts, saveDraft: (id, d) => setDrafts((s) => ({ ...s, [id]: d })),
    clearDraft: (id) => setDrafts((s) => { const n = { ...s }; delete n[id]; return n; }),
    apps, addApp: (a) => setApps((s) => [a, ...s]),
    cookies, setCookies, user, setUser,
    query, setQuery, filters, setFilters, tab, setTab,
    layers, push, pop, replace, resetNav, theme, setTheme, toggleTheme,
    toast, showToast, now,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export { COUNTRIES };
