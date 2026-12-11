import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, CheckCircle2, ChevronRight, ClipboardList, Circle, Loader2, Plane, Search, FilePenLine } from "lucide-react";
import { byId, photo, COUNTRIES } from "../data";
import { useApp, type Application } from "../store";
import { Btn, Page, spring, springBounce } from "../ui";
import { cn } from "../utils/cn";
import { CountryCard } from "./CountryCard";
import { api, type ServerApplication, type ServerEvent } from "../api";

const STAGES = [
  { t: "Application received", d: "We've got your details and payment." },
  { t: "Document check", d: "Automated checks on names, dates and files." },
  { t: "Expert review", d: "A specialist verifies everything against official rules." },
  { t: "Submitted to authority", d: "Filed with the issuing authority." },
  { t: "Decision issued", d: "Your visa or authorisation is emailed to you." },
];
const THRESH = [0, 30, 90, 180];
export const stageOf = (a: Application, now: number) => {
  const s = (now - a.createdAt) / 1000;
  let idx = 0;
  THRESH.forEach((t, i) => { if (s >= t) idx = i; });
  return idx;
};

function AppCard({ a, onOpen }: { a: Application; onOpen: () => void }) {
  const { now } = useApp();
  const c = byId(a.countryId);
  const st = stageOf(a, now);
  return (
    <motion.button layout whileTap={{ scale: 0.97 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring} onClick={onOpen} className="glass glass-press flex w-full items-center gap-3 rounded-[24px] p-2.5 text-left">
      <img src={photo(c.img, 200, 200)} alt="" className="h-16 w-16 rounded-[18px] object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold uppercase">{c.name}</p>
        <p className="tnum text-[12px] font-semibold text-[#1f6bff]">{a.id}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-400/25"><motion.div className="h-full rounded-full bg-[#1f6bff]" animate={{ width: `${((st + 1) / STAGES.length) * 100}%` }} transition={spring} /></div>
          <span className="whitespace-nowrap text-[11px] font-medium text-slate-500">{STAGES[st].t}</span>
        </div>
      </div>
      <ChevronRight size={18} className="text-slate-400" />
    </motion.button>
  );
}

export function AppsTab() {
  const { apps, drafts, push } = useApp();
  const [id, setId] = useState("");
  const [msg, setMsg] = useState("");
  const draftList = Object.entries(drafts).filter(([, d]) => d.step < 6);
  const lookup = async () => {
    const q = id.trim().toUpperCase();
    if (!q) return;
    setMsg("");
    const res = await api.track(q);
    if (res?.application) return push({ kind: "page", page: "track", appId: q });
    const a = apps.find((x) => x.id === q);
    if (a) return push({ kind: "page", page: "track", appId: a.id });
    setMsg("No application found with that ID. Check the ID and try again.");
  };
  return (
    <div className="px-4 pb-32 pt-[max(16px,env(safe-area-inset-top))]">
      <h1 className="text-[32px] font-extrabold tracking-[-0.03em]">Applications</h1>
      <p className="mt-1 text-[14px] text-slate-600">Track submitted visas and resume drafts.</p>

      <div className="glass mt-4 flex items-center gap-2 rounded-[22px] py-1.5 pl-4 pr-1.5">
        <Search size={17} className="text-slate-500" />
        <input value={id} onChange={(e) => { setId(e.target.value); setMsg(""); }} onKeyDown={(e) => e.key === "Enter" && lookup()} placeholder="Track by ID, e.g. VH-26-123456" className="h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium uppercase outline-none placeholder:normal-case placeholder:text-slate-500/70" />
        <Btn variant="tint" onClick={lookup} className="h-10 rounded-full px-4 text-[14px]">Track</Btn>
      </div>
      <AnimatePresence>{msg && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2 text-[13px] font-medium text-red-500">{msg}</motion.p>}</AnimatePresence>

      {draftList.length > 0 && (
        <>
          <h2 className="mb-2.5 mt-7 text-[17px]">Drafts in progress</h2>
          <div className="space-y-2.5">
            {draftList.map(([cid, d]) => {
              const c = byId(cid);
              return (
                <motion.button key={cid} whileTap={{ scale: 0.97 }} layout onClick={() => push({ kind: "page", page: "apply", countryId: cid })} className="glass glass-press flex w-full items-center gap-3 rounded-[22px] p-3 text-left">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-amber-400/20 text-amber-600"><FilePenLine size={19} /></span>
                  <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[15px] font-bold uppercase">{c.name}</span><span className="tnum block text-[12px] text-slate-500">Step {d.step} of 6 · saved {new Date(d.updatedAt).toLocaleDateString()}</span></span>
                  <span className="text-[13px] font-semibold text-[#1f6bff]">Resume</span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}

      <h2 className="mb-2.5 mt-7 text-[17px]">Submitted</h2>
      {apps.length ? (
        <div className="space-y-2.5">{apps.map((a) => <AppCard key={a.id} a={a} onOpen={() => push({ kind: "page", page: "track", appId: a.id })} />)}</div>
      ) : (
        <Empty icon={<ClipboardList size={28} />} title="No applications yet" text="Pick a destination and start your first application — it takes about 10 minutes." />
      )}
    </div>
  );
}

function Empty({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={springBounce} className="glass flex flex-col items-center rounded-[28px] px-6 py-10 text-center">
      <span className="glass mb-3 grid h-16 w-16 place-items-center rounded-full text-slate-500">{icon}</span>
      <p className="text-[18px] font-bold">{title}</p>
      <p className="mt-1 text-[14px] text-slate-600">{text}</p>
      {action}
    </motion.div>
  );
}

export function SavedTab() {
  const { saved, setTab, passport } = useApp();
  const list = COUNTRIES.filter((c) => saved.includes(c.id));
  return (
    <div className="px-4 pb-32 pt-[max(16px,env(safe-area-inset-top))]">
      <h1 className="text-[32px] font-extrabold tracking-[-0.03em]">Saved</h1>
      <p className="mt-1 text-[14px] text-slate-600">Destinations you've bookmarked for {passport.name} passport holders.</p>
      <div className="mt-5">
        {list.length ? (
          <div className="grid grid-cols-2 items-stretch gap-3">
            <AnimatePresence>{list.map((c, i) => <CountryCard key={c.id} c={c} i={i} origin="saved" />)}</AnimatePresence>
          </div>
        ) : (
          <Empty icon={<Bookmark size={28} />} title="Nothing saved yet" text="Tap the bookmark on any destination to keep it here." action={<Btn variant="tint" onClick={() => setTab("explore")} className="mt-5 h-11 rounded-full px-6 text-[14px]">Explore destinations</Btn>} />
        )}
      </div>
    </div>
  );
}

export function TrackPage({ appId, z }: { appId?: string; z: number }) {
  const { apps, now, pop, push, fmt, showToast } = useApp();
  const [q, setQ] = useState(appId || "");
  const [active, setActive] = useState(appId);
  const [searching, setSearching] = useState(false);
  const [msg, setMsg] = useState("");
  const [srv, setSrv] = useState<{ application: ServerApplication; events: ServerEvent[] } | null>(null);
  const [live, setLive] = useState(false);

  const localA = apps.find((x) => x.id === active);
  const serverA: Application | undefined = srv && srv.application.tracking_id === active ? {
    id: srv.application.tracking_id,
    countryId: srv.application.country_id,
    createdAt: Date.parse(srv.application.created_at),
    total: Number(srv.application.total),
    travelers: srv.application.travellers ?? 1,
    name: srv.application.full_name,
    email: srv.application.email,
    method: "card",
    speed: srv.application.speed ?? "standard",
    arrival: srv.application.arrival ?? "",
    departure: srv.application.departure ?? "",
    option: srv.application.option ?? "single",
  } : undefined;
  const a = serverA ?? localA;

  const find = async () => {
    const key = q.trim().toUpperCase();
    if (!key) return;
    setSearching(true); setMsg("");
    const res = await api.track(key);
    if (res?.application) { setSrv(res); setActive(key); setLive(true); }
    else {
      const f = apps.find((x) => x.id === key);
      if (f) { setActive(f.id); setLive(false); }
      else { setActive(undefined); setMsg("No application found with that ID."); }
    }
    setSearching(false);
  };

  useEffect(() => { if (appId) void find(); /* eslint-disable-next-line */ }, []);
  const c = a ? byId(a.countryId) : null;
  const st = a ? stageOf(a, now) : 0;

  return (
    <Page z={z} title="Track application" onBack={pop}>
      <div className="glass flex items-center gap-2 rounded-[22px] py-1.5 pl-4 pr-1.5">
        <Search size={17} className="text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && find()} placeholder="VH-26-123456" className="h-11 min-w-0 flex-1 bg-transparent text-[15px] font-medium uppercase outline-none" />
        <Btn variant="tint" onClick={find} className="h-10 rounded-full px-4 text-[14px]">{searching ? <Loader2 size={16} className="animate-spin" /> : "Track"}</Btn>
      </div>
      {msg && <p className="mt-2 text-[13px] font-medium text-red-500">{msg}</p>}

      <AnimatePresence mode="wait">
        {a && c && (
          <motion.div key={a.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring} className="mt-5 space-y-4">
            <div className="glass flex items-center gap-3.5 rounded-[26px] p-3">
              <img src={photo(c.img, 240, 240)} alt="" className="h-[72px] w-[72px] rounded-[20px] object-cover" />
              <div className="min-w-0">
                <p className="truncate text-[17px] font-bold uppercase">{c.name}</p>
                <p className="tnum text-[13px] font-semibold text-[#1f6bff]">{a.id}</p>
                <p className="tnum text-[12px] text-slate-500">{c.type} · {a.travelers} traveller{a.travelers > 1 ? "s" : ""} · {fmt(a.total)}</p>
              </div>
            </div>
            <div className="glass rounded-[26px] p-5">
              <h3 className="mb-4 text-[16px]">Status</h3>
              {STAGES.map((s, i) => {
                const done = i < st || (i === st && i < 4 && false);
                const current = i === st;
                return (
                  <div key={s.t} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ ...springBounce, delay: i * 0.06 }} className={cn("grid h-7 w-7 place-items-center rounded-full", done ? "bg-emerald-500 text-white" : current ? "glass-tint text-white shadow-[0_0_0_6px_rgba(31,107,255,.18)]" : "bg-slate-300/50 text-slate-400")}>
                        {done ? <CheckCircle2 size={16} /> : current ? <Loader2 size={15} className="animate-spin" /> : <Circle size={10} />}
                      </motion.span>
                      {i < STAGES.length - 1 && <span className={cn("my-1 w-[2px] flex-1 rounded", i < st ? "bg-emerald-400" : "bg-slate-300/60")} />}
                    </div>
                    <div className="pb-5">
                      <p className={cn("text-[14.5px] font-bold leading-tight", !done && !current && "text-slate-400")}>{s.t}</p>
                      <p className="mt-0.5 text-[12.5px] text-slate-500">{s.d}</p>
                    </div>
                  </div>
                );
              })}
              <p className="mt-1 text-[11.5px] text-slate-500">Demo timeline is accelerated. Real decisions are made by the issuing authority.</p>
            </div>
            <div className="glass space-y-1.5 rounded-[26px] p-5 text-[13.5px]">
              {[["Applicant", a.name], ["Email", a.email], ["Travel dates", `${a.arrival} → ${a.departure}`], ["Submitted", new Date(a.createdAt).toLocaleString()], ["Payment", a.method === "free" ? "No fee" : a.method === "card" ? "Card" : a.method === "apple" ? "Apple Pay" : "Google Pay"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><span className="text-slate-500">{k}</span><b className="tnum text-right">{v}</b></div>
              ))}
            </div>
            {live && srv && srv.events.length > 0 && (
              <div className="glass rounded-[26px] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[16px]">Live history</h3>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-600">Database</span>
                </div>
                <div className="space-y-2.5">
                  {srv.events.map((e, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1f6bff]" />
                      <div>
                        <p className="text-[13px] font-semibold capitalize">{e.stage.replace(/_/g, " ")}</p>
                        <p className="text-[11.5px] leading-snug text-slate-500">{e.note} · {new Date(e.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Btn onClick={() => { navigator.clipboard?.writeText(a.id); showToast("Tracking ID copied"); }} variant="glass" className="h-12 rounded-[18px] text-[14px]">Copy ID</Btn>
              <Btn onClick={() => push({ kind: "page", page: "chat" })} variant="tint" className="h-12 rounded-[18px] text-[14px]"><Plane size={15} className="-rotate-45" /> Ask about it</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
