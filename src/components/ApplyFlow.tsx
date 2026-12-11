import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, CreditCard, FileUp, Loader2, Lock, Minus, Plus, Save, ShieldCheck, Zap, Fingerprint, Plane, PartyPopper, Copy } from "lucide-react";
import { byId, docsForAll, EXPRESS_FEE, feeBreakdown, MULTI_FACTOR, photo, processingNote, PURPOSE_INFO, PURPOSES, type Country } from "../data";
import { api } from "../api";
import { useApp, type Draft } from "../store";
import { Btn, Field, Flag, IconBtn, Sheet, spring, springBounce, springPage, springSoft, Wallpaper } from "../ui";
import { cn } from "../utils/cn";
import { PayMarks } from "./Footer";

const STEPS = ["Destination", "Traveller", "Dates & docs", "Expert review", "Payment", "Confirmed"];
const today = () => new Date().toISOString().slice(0, 10);
const addMonths = (s: string, m: number) => { const d = new Date(s); d.setMonth(d.getMonth() + m); return d; };
const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

function luhn(num: string) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) { let n = Number(num[i]); if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; }
  return num.length >= 13 && sum % 10 === 0;
}

export function calc(c: Country, d: Pick<Draft, "option" | "speed" | "travelers">, factor: number) {
  const base = Math.round(c.fee * factor);
  const multi = d.option === "multiple" && base > 0 ? Math.round(base * MULTI_FACTOR) : 0;
  const per = base + multi;
  const express = d.speed === "express" && base > 0 ? EXPRESS_FEE : 0;
  return { base, multi, per, express, total: per * d.travelers + express, ...feeBreakdown(base) };
}

function blank(name: string | undefined, email: string | undefined, nationality: string, purpose = "Tourism"): Draft {
  const [f = "", ...l] = (name || "").split(" ");
  return {
    step: 1, option: "single", speed: "standard", travelers: 1,
    firstName: f, lastName: l.join(" "), email: email || "", phone: "", dob: "", gender: "",
    nationality, passportNo: "", passportIssue: "", passportExpiry: "",
    arrival: "", departure: "", purpose, docs: {}, agree: false, updatedAt: 0,
  };
}

function validate(step: number, d: Draft, c: Country): Record<string, string> {
  const e: Record<string, string> = {};
  const req = (k: keyof Draft, msg: string) => { if (!String(d[k] ?? "").trim()) e[k] = msg; };
  if (step === 2) {
    req("firstName", "Enter your first name"); req("lastName", "Enter your last name");
    if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = "Enter a valid email address";
    if (!/^\+?[\d\s-]{7,16}$/.test(d.phone)) e.phone = "Enter a valid phone number";
    if (!d.dob) e.dob = "Enter your date of birth"; else if (d.dob >= today()) e.dob = "Date of birth must be in the past";
    req("gender", "Select an option"); req("nationality", "Enter nationality");
    if (!/^[A-Za-z0-9]{6,9}$/.test(d.passportNo)) e.passportNo = "Passport number is 6-9 letters/digits";
    if (!d.passportIssue) e.passportIssue = "Enter issue date"; else if (d.passportIssue > today()) e.passportIssue = "Issue date can't be in the future";
    if (!d.passportExpiry) e.passportExpiry = "Enter expiry date";
    else if (d.passportExpiry <= today()) e.passportExpiry = "Passport has expired";
    else if (d.passportIssue && d.passportExpiry <= d.passportIssue) e.passportExpiry = "Expiry must be after issue date";
  }
  if (step === 3) {
    if (!d.arrival) e.arrival = "Select arrival date"; else if (d.arrival < today()) e.arrival = "Arrival can't be in the past";
    if (!d.departure) e.departure = "Select departure date"; else if (d.arrival && d.departure < d.arrival) e.departure = "Departure must be after arrival";
    else if (d.arrival && daysBetween(d.arrival, d.departure) > c.validityDays) e.departure = `Stay can't exceed ${c.validity}`;
    docsForAll(c, d.purpose).filter((x) => x.required && !d.docs[x.id]?.ready).forEach((x) => { e["doc-" + x.id] = "Required"; });
    if (Object.keys(e).some((k) => k.startsWith("doc-"))) e.docs = "Please provide all required documents";
  }
  if (step === 4) {
    if (d.arrival && d.passportExpiry < addMonths(d.arrival, 6).toISOString().slice(0, 10)) { e.passportExpiry = "x"; e.docs = "Passport must be valid 6+ months after arrival — edit your passport or dates."; }
    else if (d.arrival && d.departure && daysBetween(d.arrival, d.departure) > c.validityDays) { e.departure = "x"; e.docs = `Stay exceeds the ${c.validity} validity — edit your dates.`; }
    if (!d.agree) e.agree = "Please accept the terms to continue";
  }
  return e;
}

export function ApplyFlow({ countryId, purpose, z }: { countryId: string; purpose?: string; z: number }) {
  const { drafts, saveDraft, clearDraft, pop, passport, fmt, addApp, replace, resetNav, user, showToast, push, currency } = useApp();
  const c = byId(countryId);
  const [d, setD] = useState<Draft>(() => { const base = drafts[countryId] ?? blank(user?.name, user?.email, passport.name, purpose); return purpose ? { ...base, purpose } : base; });
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<number | null>(drafts[countryId]?.updatedAt || null);
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState<"card" | "apple" | "google">("card");
  const [appId, setAppId] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const fee = useMemo(() => calc(c, d, passport.factor), [c, d, passport]);

  const set = (p: Partial<Draft>) => { setD((s) => ({ ...s, ...p })); const k = Object.keys(p); setErrors((e) => { const n = { ...e }; k.forEach((x) => delete n[x]); return n; }); };

  // autosave draft (debounced)
  useEffect(() => {
    if (d.step >= 6) return;
    const t = setTimeout(() => { const ts = Date.now(); saveDraft(countryId, { ...d, updatedAt: ts }); setSavedAt(ts); }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);

  const go = (step: number) => { setDir(step > d.step ? 1 : -1); setD((s) => ({ ...s, step })); setErrors({}); scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const next = () => {
    const e = validate(d.step, d, c);
    if (Object.keys(e).length) { setErrors(e); scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); return; }
    go(d.step + 1);
  };
  const back = () => { if (d.step === 1 || d.step === 6) pop(); else go(d.step - 1); };
  const saveExit = () => { saveDraft(countryId, { ...d, updatedAt: Date.now() }); showToast("Draft saved — resume anytime"); pop(); };

  const complete = async (m: string) => {
    const local = `VH-${String(new Date().getFullYear()).slice(2)}-${Math.floor(100000 + Math.random() * 900000)}`;
    setPayOpen(false);
    const srv = await api.createApplication({
      countryId,
      countryName: c.name,
      fullName: `${d.firstName} ${d.lastName}`.trim(),
      email: d.email,
      phone: d.phone,
      passportNo: d.passportNo.toUpperCase(),
      nationality: d.nationality || passport.name,
      purpose: d.purpose,
      arrival: d.arrival || undefined,
      departure: d.departure || undefined,
      travellers: d.travelers,
      option: d.option,
      speed: d.speed,
      total: fee.total,
    });
    const id = srv?.tracking_id ?? local;
    addApp({ id, countryId, createdAt: Date.now(), total: fee.total, travelers: d.travelers, name: `${d.firstName} ${d.lastName}`.trim(), email: d.email, method: m, speed: d.speed, arrival: d.arrival, departure: d.departure, option: d.option });
    clearDraft(countryId);
    setAppId(id);
    setDir(1);
    setD((s) => ({ ...s, step: 6 }));
    scroller.current?.scrollTo({ top: 0 });
    showToast(srv ? "Saved to secure database" : "Saved on this device");
  };

  const err = Object.keys(errors).length;
  const pct = ((d.step - 1) / (STEPS.length - 1)) * 100;

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ zIndex: z, boxShadow: "-20px 0 50px -20px rgba(20,30,80,.35)" }}
      initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={springPage}
    >
      <Wallpaper />
      <div className="relative z-10 flex h-full flex-col">
        {/* header */}
        <div className="glass relative z-20 px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))]" style={{ borderRadius: 0 }}>
          <div className="mx-auto flex w-full max-w-[820px] items-center gap-2">
            <IconBtn label="Back" onClick={back}><ChevronLeft size={22} /></IconBtn>
            <div className="min-w-0 flex-1 text-center leading-tight">
              <p className="truncate text-[16px] font-bold">{c.name}</p>
              <p className="tnum text-[12px] font-medium text-slate-500">Step {d.step} of 6 · {STEPS[d.step - 1]}</p>
            </div>
            {d.step < 6 ? <IconBtn label="Save and exit" onClick={saveExit}><Save size={17} /></IconBtn> : <span className="w-10" />}
          </div>
          <div className="mx-1 mt-3">
            <div className="relative h-[7px] overflow-hidden rounded-full bg-slate-400/25 shadow-[inset_0_1px_2px_rgba(0,0,0,.15)]">
              <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#4f8cff] to-[#1f6bff] shadow-[0_0_10px_rgba(31,107,255,.6)]" animate={{ width: `${Math.max(pct, 4)}%` }} transition={springSoft} />
            </div>
            <div className="mt-2 flex justify-between">
              {STEPS.map((s, i) => (
                <motion.span key={s} animate={{ scale: i + 1 === d.step ? 1.25 : 1, backgroundColor: i + 1 <= d.step ? "#1f6bff" : "rgba(120,130,160,.4)" }} transition={springBounce} className="h-[7px] w-[7px] rounded-full" />
              ))}
            </div>
          </div>
        </div>

        {/* body */}
        <div ref={scroller} className="relative flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={d.step}
              custom={dir}
              variants={{ enter: (x: number) => ({ x: x * 70, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (x: number) => ({ x: x * -70, opacity: 0 }) }}
              initial="enter" animate="center" exit="exit"
              transition={{ ...spring, opacity: { duration: 0.15 } }}
              className="mx-auto w-full max-w-[820px] px-4 pb-6 pt-4"
            >
              <AnimatePresence>
                {err > 0 && (
                  <motion.div initial={{ opacity: 0, height: 0, x: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -8, 8, -5, 5, 0] }} exit={{ opacity: 0, height: 0 }} className="mb-4 flex items-center gap-2 rounded-[18px] bg-red-500/10 px-3.5 py-3 text-[13.5px] font-semibold text-red-600 ring-1 ring-red-500/25">
                    <AlertTriangle size={16} /> {errors.docs || `Please fix ${err} highlighted ${err === 1 ? "field" : "fields"}`}
                  </motion.div>
                )}
              </AnimatePresence>
              {d.step === 1 && <Step1 c={c} d={d} set={set} fee={fee} fmt={fmt} />}
              {d.step === 2 && <Step2 d={d} set={set} errors={errors} />}
              {d.step === 3 && <Step3 c={c} d={d} set={set} errors={errors} />}
              {d.step === 4 && <Step4 c={c} d={d} set={set} errors={errors} fee={fee} fmt={fmt} onTerms={() => push({ kind: "page", page: "info", key: "terms" })} goStep={go} />}
              {d.step === 5 && <Step5 d={d} fee={fee} fmt={fmt} method={method} setMethod={setMethod} currencyCode={currency.code} />}
              {d.step === 6 && <Step6 c={c} d={d} id={appId} fee={fee} fmt={fmt} onTrack={() => replace({ kind: "page", page: "track", appId })} onHome={resetNav} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* footer nav */}
        {d.step < 6 && (
          <div className="glass relative z-20 px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3" style={{ borderRadius: 0 }}>
            <div className="mx-auto mb-2 flex w-full max-w-[820px] items-center justify-between text-[11.5px] text-slate-500">
              <span className="flex items-center gap-1"><Save size={11} /> {savedAt ? `Draft saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Draft saves automatically"}</span>
              <span className="tnum font-semibold text-[#0b1230]">Total {fmt(fee.total)}</span>
            </div>
            <div className="mx-auto flex w-full max-w-[820px] gap-2.5">
              {d.step > 1 && <Btn onClick={back} className="h-[54px] w-[60px] rounded-[20px]" aria-label="Previous step"><ChevronLeft size={22} /></Btn>}
              {d.step < 5 ? (
                <Btn variant="tint" onClick={next} className="h-[54px] flex-1 rounded-[20px] text-[16px]">Continue <ChevronRight size={19} /></Btn>
              ) : (
                <Btn variant="tint" onClick={() => (fee.total === 0 ? complete("free") : setPayOpen(true))} className="h-[54px] flex-1 rounded-[20px] text-[16px]">
                  <Lock size={16} /> {fee.total === 0 ? "Submit application" : `Pay ${fmt(fee.total)}`}
                </Btn>
              )}
            </div>
          </div>
        )}

        <AnimatePresence>
          {payOpen && <StripeSheet z={50} method={method} total={fmt(fee.total)} email={d.email} onClose={() => setPayOpen(false)} onPaid={complete} />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ---------------- steps ---------------- */
type FeeCalc = ReturnType<typeof calc>;

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass rounded-[24px] p-4", className)}>{children}</div>;
}
function Heading({ title, sub }: { title: string; sub: string }) {
  return <div className="mb-4"><h2 className="text-[24px]">{title}</h2><p className="mt-1 text-[14px] text-slate-600">{sub}</p></div>;
}
function Choice({ active, onClick, title, sub, right, disabled }: { active: boolean; onClick: () => void; title: string; sub: string; right?: string; disabled?: boolean }) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} transition={springBounce} disabled={disabled} onClick={onClick} className={cn("glass glass-press flex w-full items-center gap-3 rounded-[20px] p-3.5 text-left disabled:opacity-45", active && "ring-2 ring-[#1f6bff]")}>
      <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px]", active ? "border-[#1f6bff] bg-[#1f6bff] text-white" : "border-slate-400/60")}>
        {active && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springBounce}><Check size={14} strokeWidth={3} /></motion.span>}
      </span>
      <span className="flex-1 leading-tight"><span className="block text-[15px] font-bold">{title}</span><span className="block text-[12.5px] text-slate-500">{sub}</span></span>
      {right && <span className="tnum text-[13px] font-bold text-[#1f6bff]">{right}</span>}
    </motion.button>
  );
}

function Step1({ c, d, set, fee, fmt }: { c: Country; d: Draft; set: (p: Partial<Draft>) => void; fee: FeeCalc; fmt: (n: number) => string }) {
  const free = fee.base === 0;
  return (
    <>
      <Heading title="Destination & visa type" sub="Confirm where you're going and choose your options." />
      <Card className="flex gap-3.5 !p-2.5">
        <img src={photo(c.img, 240, 240)} alt={c.name} className="h-[84px] w-[84px] shrink-0 rounded-[18px] object-cover shadow-[0_6px_14px_-4px_rgba(0,0,0,.4)]" />
        <div className="min-w-0 flex-1 py-1">
          <div className="flex items-center gap-1.5"><Flag iso={c.iso} size={18} /><p className="truncate text-[15px] font-bold uppercase">{c.name}</p></div>
          <p className="mt-1 text-[13px] font-semibold text-[#1f6bff]">{c.type}</p>
          <p className="tnum text-[12.5px] text-slate-500">Valid {c.validity} · {processingNote(c)}</p>
        </div>
      </Card>

      <h3 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Entry</h3>
      <div className="space-y-2.5">
        <Choice active={d.option === "single"} onClick={() => set({ option: "single" })} title="Single entry" sub="One trip within the validity period" right="Included" />
        <Choice active={d.option === "multiple"} disabled={free} onClick={() => set({ option: "multiple" })} title="Multiple entry" sub={free ? "Not available for this route" : "Enter as many times as you need"} right={free ? undefined : `+${fmt(Math.round(fee.base * MULTI_FACTOR))}`} />
      </div>

      <h3 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Processing</h3>
      <div className="space-y-2.5">
        <Choice active={d.speed === "standard"} onClick={() => set({ speed: "standard" })} title="Standard" sub={processingNote(c)} right="Included" />
        <Choice active={d.speed === "express"} disabled={free} onClick={() => set({ speed: "express" })} title="Priority" sub={free ? "Not available for this route" : "Moved to the front of our expert queue"} right={free ? undefined : `+${fmt(EXPRESS_FEE)}`} />
      </div>

      <h3 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Travellers</h3>
      <Card className="flex items-center justify-between !py-3">
        <span className="text-[15px] font-semibold">Number of travellers</span>
        <div className="flex items-center gap-3">
          <Btn aria-label="Fewer travellers" onClick={() => set({ travelers: Math.max(1, d.travelers - 1) })} className="h-9 w-9 rounded-full"><Minus size={16} /></Btn>
          <motion.span key={d.travelers} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springBounce} className="tnum w-5 text-center text-[19px] font-bold">{d.travelers}</motion.span>
          <Btn aria-label="More travellers" onClick={() => set({ travelers: Math.min(6, d.travelers + 1) })} className="h-9 w-9 rounded-full"><Plus size={16} /></Btn>
        </div>
      </Card>

      <Card className="mt-5 bg-gradient-to-br from-[#1f6bff]/10 to-transparent">
        <div className="flex items-end justify-between">
          <span className="text-[13px] font-semibold text-slate-600">Estimated total</span>
          <motion.span key={fee.total} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springBounce} className="tnum text-[26px] font-extrabold text-[#1f6bff]">{fmt(fee.total)}</motion.span>
        </div>
      </Card>
    </>
  );
}

function Step2({ d, set, errors }: { d: Draft; set: (p: Partial<Draft>) => void; errors: Record<string, string> }) {
  const f = (k: keyof Draft) => ({ value: String(d[k] ?? ""), onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [k]: e.target.value } as Partial<Draft>), className: cn("field", errors[k as string] && "err") });
  return (
    <>
      <Heading title="Traveller & passport" sub="Enter details exactly as shown on your passport." />
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" error={errors.firstName}><input {...f("firstName")} autoComplete="given-name" placeholder="Rahim" /></Field>
          <Field label="Last name" error={errors.lastName}><input {...f("lastName")} autoComplete="family-name" placeholder="Uddin" /></Field>
        </div>
        <Field label="Email" error={errors.email}><input {...f("email")} type="email" inputMode="email" placeholder="you@example.com" /></Field>
        <Field label="Phone / WhatsApp" error={errors.phone}><input {...f("phone")} type="tel" inputMode="tel" placeholder="+880 1712 345678" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date of birth" error={errors.dob}><input {...f("dob")} type="date" max={today()} /></Field>
          <Field label="Nationality" error={errors.nationality}><input {...f("nationality")} /></Field>
        </div>
        <Field label="Gender" error={errors.gender}>
          <div className="glass grid grid-cols-3 rounded-[16px] p-1">
            {["Female", "Male", "Other"].map((g) => (
              <button key={g} type="button" onClick={() => set({ gender: g })} className="relative z-10 py-2.5 text-[14px] font-semibold">
                {d.gender === g && <motion.span layoutId="gender" transition={spring} className="glass glass-tint absolute inset-0 -z-10 rounded-[12px]" />}
                <span className={d.gender === g ? "text-white" : ""}>{g}</span>
              </button>
            ))}
          </div>
        </Field>
        <Field label="Passport number" error={errors.passportNo}><input {...f("passportNo")} onChange={(e) => set({ passportNo: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} maxLength={9} placeholder="A01234567" className={cn("field uppercase tracking-widest", errors.passportNo && "err")} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Issue date" error={errors.passportIssue}><input {...f("passportIssue")} type="date" max={today()} /></Field>
          <Field label="Expiry date" error={errors.passportExpiry}><input {...f("passportExpiry")} type="date" min={today()} /></Field>
        </div>
      </div>
      {d.travelers > 1 && <p className="mt-4 text-[12.5px] text-slate-500">Lead traveller shown. We'll email you a secure link for the other {d.travelers - 1} traveller{d.travelers > 2 ? "s" : ""}.</p>}
    </>
  );
}

function Step3({ c, d, set, errors }: { c: Country; d: Draft; set: (p: Partial<Draft>) => void; errors: Record<string, string> }) {
  const docs = docsForAll(c, d.purpose);
  const setDoc = (id: string, v: Partial<Draft["docs"][string]>) => set({ docs: { ...d.docs, [id]: { ...(d.docs[id] ?? { ready: false }), ...v } } });
  const done = docs.filter((x) => d.docs[x.id]?.ready).length;
  return (
    <>
      <Heading title="Travel dates & documents" sub="When are you travelling, and what do you have ready?" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Arrival" error={errors.arrival}><input type="date" min={today()} value={d.arrival} onChange={(e) => set({ arrival: e.target.value })} className={cn("field", errors.arrival && "err")} /></Field>
        <Field label="Departure" error={errors.departure}><input type="date" min={d.arrival || today()} value={d.departure} onChange={(e) => set({ departure: e.target.value })} className={cn("field", errors.departure && "err")} /></Field>
      </div>
      <div className="mt-3.5">
        <Field label="Purpose of travel">
          <select className="field" value={d.purpose} onChange={(e) => set({ purpose: e.target.value })}>
            {PURPOSES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <p className="mt-1.5 text-[12px] leading-snug text-slate-500">{PURPOSE_INFO[d.purpose]?.note ?? "Select why you are travelling."}</p>
      </div>

      <div className="mb-3 mt-7 flex items-end justify-between">
        <h3 className="text-[17px]">Document checklist</h3>
        <span className="tnum text-[13px] font-semibold text-slate-500">{done}/{docs.length} ready</span>
      </div>
      <div className="space-y-2.5">
        {docs.map((x) => {
          const st = d.docs[x.id];
          const noUpload = x.id === "email" || x.id === "form" || x.id === "travel";
          return (
            <motion.div layout key={x.id} className={cn("glass flex items-center gap-3 rounded-[20px] p-3", errors["doc-" + x.id] && "ring-2 ring-red-400/70")}>
              <motion.button whileTap={{ scale: 0.82 }} transition={springBounce} onClick={() => setDoc(x.id, { ready: !st?.ready })} aria-label={`Mark ${x.label} ready`} className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border-[1.5px]", st?.ready ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-400/60")}>
                {st?.ready && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springBounce}><Check size={16} strokeWidth={3} /></motion.span>}
              </motion.button>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-[14px] font-semibold">{x.label}{x.required && <span className="text-red-500"> *</span>}</p>
                <p className="truncate text-[12px] text-slate-500">{st?.file ? `📎 ${st.file}` : x.hint}</p>
              </div>
              {!noUpload && (
                <label className="glass glass-press grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full" aria-label={`Upload ${x.label}`}>
                  <FileUp size={16} />
                  <input type="file" className="hidden" accept="image/*,application/pdf" onChange={(e) => { const f = e.target.files?.[0]; if (f) setDoc(x.id, { file: f.name, ready: true }); }} />
                </label>
              )}
            </motion.div>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] text-slate-500">Files stay on your device in this demo. Items marked * are required.</p>
    </>
  );
}

function Step4({ c, d, set, errors, fee, fmt, onTerms, goStep }: { c: Country; d: Draft; set: (p: Partial<Draft>) => void; errors: Record<string, string>; fee: FeeCalc; fmt: (n: number) => string; onTerms: () => void; goStep: (n: number) => void }) {
  const checks = useMemo(() => {
    const need = docsForAll(c, d.purpose).filter((x) => x.required);
    const stay = d.arrival && d.departure ? daysBetween(d.arrival, d.departure) : 0;
    const validTo = d.arrival ? addMonths(d.arrival, 6).toISOString().slice(0, 10) : today();
    return [
      { ok: /^[A-Za-z][A-Za-z\s'’.-]*$/.test(`${d.firstName} ${d.lastName}`), label: "Name uses letters only, as on passport" },
      { ok: d.passportExpiry >= validTo, label: "Passport valid 6+ months after arrival", fatal: true },
      { ok: stay <= c.validityDays, label: `Stay (${stay} days) within ${c.validity} validity`, fatal: true },
      { ok: need.every((x) => d.docs[x.id]?.ready), label: "All required documents provided" },
      { ok: /^\S+@\S+\.\S+$/.test(d.email), label: "Contact details look correct" },
    ];
  }, [c, d]);
  const [shown, setShown] = useState(0);
  useEffect(() => { if (shown >= checks.length) return; const t = setTimeout(() => setShown((s) => s + 1), 380); return () => clearTimeout(t); }, [shown, checks.length]);
  const fatal = checks.some((x) => x.fatal && !x.ok);

  const row = (k: string, v: string) => (<div className="flex justify-between gap-4 py-1.5 text-[13.5px]"><span className="text-slate-500">{k}</span><span className="tnum text-right font-semibold">{v}</span></div>);
  return (
    <>
      <Heading title="Expert review" sub="A VisaHOBe specialist-style check runs before you pay." />
      <Card>
        <div className="mb-2 flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-600" /><h3 className="text-[16px]">Expert check</h3></div>
        <div className="space-y-2.5">
          {checks.map((ch, i) => (
            <div key={ch.label} className="flex items-center gap-2.5 text-[13.5px]">
              <span className="grid h-6 w-6 place-items-center">
                {i < shown ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springBounce} className={cn("grid h-6 w-6 place-items-center rounded-full text-white", ch.ok ? "bg-emerald-500" : ch.fatal ? "bg-red-500" : "bg-amber-500")}>
                    {ch.ok ? <Check size={14} strokeWidth={3} /> : <AlertTriangle size={13} />}
                  </motion.span>
                ) : <Loader2 size={17} className="animate-spin text-slate-400" />}
              </span>
              <span className={cn("flex-1", i >= shown && "text-slate-400")}>{ch.label}</span>
            </div>
          ))}
        </div>
        <AnimatePresence>
          {shown >= checks.length && fatal && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
              <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-[12.5px] font-medium text-red-600">Some details block submission. Update your passport or travel dates.</p>
              <div className="mt-2 flex gap-2"><Btn onClick={() => goStep(2)} className="h-9 rounded-full px-4 text-[13px]">Edit passport</Btn><Btn onClick={() => goStep(3)} className="h-9 rounded-full px-4 text-[13px]">Edit dates</Btn></div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <h3 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Summary</h3>
      <Card className="divide-y-[.5px] divide-slate-900/10 !py-2">
        <div>{row("Destination", `${c.name} · ${c.type}`)}{row("Entry / speed", `${d.option === "multiple" ? "Multiple" : "Single"} · ${d.speed === "express" ? "Priority" : "Standard"}`)}</div>
        <div>{row("Traveller", `${d.firstName} ${d.lastName}`)}{row("Passport", d.passportNo)}{row("Email", d.email)}</div>
        <div>{row("Dates", `${d.arrival} → ${d.departure}`)}{row("Purpose", d.purpose)}{row("Travellers", String(d.travelers))}</div>
      </Card>

      <h3 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Price</h3>
      <Card>
        {row("Government fee", fmt(fee.gov * d.travelers))}
        {row("Service fee", fmt(fee.service * d.travelers))}
        {row("Expert check", fmt(fee.expert * d.travelers))}
        {fee.multi > 0 && row("Multiple entry", fmt(fee.multi * d.travelers))}
        {fee.express > 0 && row("Priority processing", fmt(fee.express))}
        <div className="hairline my-2" />
        <div className="flex items-center justify-between"><span className="font-bold">Total</span><span className="tnum text-[22px] font-extrabold text-[#1f6bff]">{fmt(fee.total)}</span></div>
      </Card>

      <motion.button whileTap={{ scale: 0.98 }} onClick={() => set({ agree: !d.agree })} className={cn("glass mt-5 flex w-full items-start gap-3 rounded-[20px] p-3.5 text-left", errors.agree && "ring-2 ring-red-400/70")}>
        <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-[1.5px]", d.agree ? "border-[#1f6bff] bg-[#1f6bff] text-white" : "border-slate-400/60")}>{d.agree && <Check size={15} strokeWidth={3} />}</span>
        <span className="text-[13px] leading-snug">I confirm the details are correct and accept the <span role="link" onClick={(e) => { e.stopPropagation(); onTerms(); }} className="font-semibold text-[#1f6bff] underline">Terms & Conditions</span>. VisaHOBe is not a government agency.</span>
      </motion.button>
      {errors.agree && <p className="mt-1.5 text-[12px] font-medium text-red-500">{errors.agree}</p>}
    </>
  );
}

function Step5({ d, fee, fmt, method, setMethod, currencyCode }: { d: Draft; fee: FeeCalc; fmt: (n: number) => string; method: string; setMethod: (m: "card" | "apple" | "google") => void; currencyCode: string }) {
  const opts: { id: "card" | "apple" | "google"; label: string; sub: string; icon: ReactNode }[] = [
    { id: "card", label: "Credit or debit card", sub: "Visa, Mastercard, American Express", icon: <CreditCard size={20} /> },
    { id: "apple", label: "Apple Pay", sub: "Pay with Face ID or Touch ID", icon: <Fingerprint size={20} /> },
    { id: "google", label: "Google Pay", sub: "Pay with your saved Google cards", icon: <Zap size={20} /> },
  ];
  return (
    <>
      <Heading title="Secure payment" sub="Choose how you'd like to pay. Powered by Stripe." />
      <Card className="mb-5 flex items-center justify-between">
        <div><p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Amount due</p><p className="tnum text-[30px] font-extrabold leading-tight text-[#1f6bff]">{fmt(fee.total)}</p><p className="tnum text-[12px] text-slate-500">{d.travelers} traveller{d.travelers > 1 ? "s" : ""} · shown in {currencyCode}</p></div>
        <span className="glass grid h-12 w-12 place-items-center rounded-full"><Lock size={20} className="text-emerald-600" /></span>
      </Card>
      {fee.total === 0 ? (
        <Card className="text-center"><p className="text-[16px] font-bold">No payment needed</p><p className="mt-1 text-[13.5px] text-slate-600">This route has no fee. Submit your application to receive a tracking ID.</p></Card>
      ) : (
        <div className="space-y-2.5">
          {opts.map((o) => (
            <motion.button key={o.id} whileTap={{ scale: 0.97 }} transition={springBounce} onClick={() => setMethod(o.id)} className={cn("glass glass-press flex w-full items-center gap-3.5 rounded-[22px] p-3.5 text-left", method === o.id && "ring-2 ring-[#1f6bff]")}>
              <span className={cn("grid h-11 w-11 place-items-center rounded-[14px]", o.id === "apple" ? "bg-black text-white" : o.id === "google" ? "bg-white text-[#4285f4] shadow-[inset_0_0_0_.5px_rgba(0,0,0,.15)]" : "bg-[#1f6bff]/12 text-[#1f6bff]")}>{o.icon}</span>
              <span className="flex-1 leading-tight"><span className="block text-[15px] font-bold">{o.label}</span><span className="block text-[12.5px] text-slate-500">{o.sub}</span></span>
              <span className={cn("grid h-6 w-6 place-items-center rounded-full border-[1.5px]", method === o.id ? "border-[#1f6bff] bg-[#1f6bff] text-white" : "border-slate-400/60")}>{method === o.id && <Check size={14} strokeWidth={3} />}</span>
            </motion.button>
          ))}
        </div>
      )}
      <div className="mt-5"><PayMarks /></div>
      <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-snug text-slate-500"><ShieldCheck size={14} className="mt-0.5 shrink-0" /> Secure payments by Stripe. VisaHOBe never stores your card details. Demo checkout — no real charge is made.</p>
    </>
  );
}

function Step6({ c, d, id, fee, fmt, onTrack, onHome }: { c: Country; d: Draft; id: string; fee: FeeCalc; fmt: (n: number) => string; onTrack: () => void; onHome: () => void }) {
  const { showToast } = useApp();
  return (
    <div className="relative text-center">
      <div className="pointer-events-none absolute left-1/2 top-12">
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <motion.i key={i} initial={{ x: 0, y: 0, scale: 0, opacity: 1 }} animate={{ x: Math.cos(a) * (90 + (i % 3) * 25), y: Math.sin(a) * (90 + (i % 3) * 25), scale: 1, opacity: 0 }} transition={{ duration: 1.1, delay: 0.25 }} className="absolute h-2 w-2 rounded-full" style={{ background: ["#1f6bff", "#34c759", "#ff9f0a", "#ff375f"][i % 4] }} />;
        })}
      </div>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springBounce} className="glass glass-green mx-auto mt-4 grid h-24 w-24 place-items-center rounded-full">
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} /></svg>
      </motion.div>
      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.3 }} className="mt-5 text-[26px]">Application submitted</motion.h2>
      <p className="mt-1 text-[14px] text-slate-600">Thank you, {d.firstName}. Your {c.name} {c.type} is with our experts.</p>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.4 }} className="glass mt-6 rounded-[26px] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-slate-500">Application tracking ID</p>
        <p className="tnum mt-1 text-[30px] font-extrabold tracking-tight text-[#1f6bff]">{id}</p>
        <button onClick={() => { navigator.clipboard?.writeText(id); showToast("Tracking ID copied"); }} className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600"><Copy size={13} /> Copy ID</button>
        <div className="hairline my-4" />
        <div className="space-y-1.5 text-left text-[13.5px]">
          <div className="flex justify-between"><span className="text-slate-500">Traveller</span><b>{d.firstName} {d.lastName}</b></div>
          <div className="flex justify-between"><span className="text-slate-500">Travel dates</span><b className="tnum">{d.arrival} → {d.departure}</b></div>
          <div className="flex justify-between"><span className="text-slate-500">Paid</span><b className="tnum">{fmt(fee.total)}</b></div>
          <div className="flex justify-between"><span className="text-slate-500">Estimated</span><b className="tnum">{processingNote(c).replace("Typical processing ", "")}</b></div>
        </div>
      </motion.div>
      <p className="mt-4 text-[12.5px] text-slate-500">A confirmation email has been sent to <b>{d.email}</b>.</p>
      <div className="mt-6 space-y-2.5">
        <Btn variant="tint" onClick={onTrack} className="h-[54px] w-full rounded-[20px] text-[16px]"><Plane size={17} className="-rotate-45" /> Track application in app</Btn>
        <Btn onClick={onHome} className="h-[54px] w-full rounded-[20px] text-[16px]"><PartyPopper size={17} /> Back to destinations</Btn>
      </div>
    </div>
  );
}

/* ---------------- Stripe-style checkout sheet ---------------- */
function StripeSheet({ z, method, total, email, onClose, onPaid }: { z: number; method: "card" | "apple" | "google"; total: string; email: string; onClose: () => void; onPaid: (m: string) => void }) {
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [zip, setZip] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");

  const pay = () => {
    if (method === "card") {
      const e: Record<string, string> = {};
      if (!luhn(num.replace(/\s/g, ""))) e.num = "Enter a valid card number";
      const m = exp.match(/^(\d\d)\/(\d\d)$/);
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || new Date(2000 + Number(m[2]), Number(m[1])) < new Date()) e.exp = "Invalid expiry";
      if (!/^\d{3,4}$/.test(cvc)) e.cvc = "Invalid CVC";
      if (name.trim().length < 2) e.name = "Enter name on card";
      setErr(e);
      if (Object.keys(e).length) return;
    }
    setBusy(true); setFail("");
    setTimeout(() => { setBusy(false); onPaid(method); }, 1900);
  };
  const brand = /^4/.test(num) ? "Visa" : /^(5[1-5]|2[2-7])/.test(num) ? "Mastercard" : /^3[47]/.test(num) ? "Amex" : "";

  return (
    <Sheet z={z} onClose={busy ? () => {} : onClose} title={method === "card" ? "Pay by card" : method === "apple" ? "Apple Pay" : "Google Pay"}>
      <div className="space-y-4 pt-1">
        <div className="flex items-center justify-between rounded-[18px] bg-[#1f6bff]/8 px-4 py-3">
          <div className="leading-tight"><p className="text-[12px] text-slate-500">VisaHOBe Ltd</p><p className="tnum text-[22px] font-extrabold">{total}</p></div>
          <span className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-500"><Lock size={13} /> Powered by <b className="text-[#635bff]">stripe</b></span>
        </div>

        {method === "card" && (
          <div className="space-y-3">
            <Field label="Card number" error={err.num}>
              <div className="relative">
                <input className={cn("field pr-20", err.num && "err")} inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={num} onChange={(e) => { setNum(e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim()); setErr({ ...err, num: "" }); }} />
                {brand && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#1f6bff]">{brand}</span>}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Expiry" error={err.exp}><input className={cn("field", err.exp && "err")} inputMode="numeric" placeholder="MM/YY" value={exp} onChange={(e) => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); setExp(v); }} /></Field>
              <Field label="CVC" error={err.cvc}><input className={cn("field", err.cvc && "err")} inputMode="numeric" placeholder="123" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} /></Field>
            </div>
            <Field label="Name on card" error={err.name}><input className={cn("field", err.name && "err")} autoComplete="cc-name" placeholder="Rahim Uddin" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Postcode (optional)"><input className="field" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="1212" /></Field>
            <p className="text-[11.5px] text-slate-500">Demo mode: use test card <button className="font-semibold text-[#1f6bff]" onClick={() => { setNum("4242 4242 4242 4242"); setExp("12/34"); setCvc("123"); setName(name || "Test Traveller"); }}>4242 4242 4242 4242</button>, any future date, any CVC.</p>
          </div>
        )}
        {method === "apple" && (
          <div className="glass rounded-[22px] p-4 text-center">
            <Fingerprint size={44} className="mx-auto text-slate-700" />
            <p className="mt-2 text-[15px] font-bold">Confirm with Face ID or Touch ID</p>
            <p className="mt-0.5 text-[12.5px] text-slate-500">Card •••• 4242 · Receipt to {email || "your email"}</p>
          </div>
        )}
        {method === "google" && (
          <div className="glass rounded-[22px] p-4">
            <div className="flex items-center gap-3"><span className="grid h-10 w-14 place-items-center rounded-lg bg-[#1a1f71] text-[11px] font-extrabold italic text-white">VISA</span><div className="leading-tight"><p className="text-[14.5px] font-bold">Visa •••• 4242</p><p className="text-[12px] text-slate-500">Google Pay · expires 12/34</p></div><Check size={18} className="ml-auto text-[#1f6bff]" /></div>
          </div>
        )}
        {fail && <p className="text-[13px] font-medium text-red-500">{fail}</p>}
        <Btn onClick={pay} disabled={busy} className={cn("h-[56px] w-full rounded-[22px] text-[16.5px]", method === "apple" ? "glass glass-ink" : method === "google" ? "glass glass-ink" : "glass glass-tint")}>
          {busy ? <><Loader2 className="animate-spin" size={19} /> Processing…</> : method === "apple" ? <>Pay with Apple Pay</> : method === "google" ? <>Pay with Google Pay</> : <><Lock size={16} /> Pay {total}</>}
        </Btn>
        <div className="pb-1"><PayMarks /></div>
      </div>
    </Sheet>
  );
}
