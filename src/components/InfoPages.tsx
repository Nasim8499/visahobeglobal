import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, CalendarCheck, ChevronRight, Copy, ExternalLink, Mail, MapPin, MessageCircle, Sparkles, ShieldCheck, Calculator, ArrowRightLeft } from "lucide-react";
import { COUNTRIES, CURRENCIES, OFFICIAL_SOURCES, TYPE_GROUPS, typeGroup, type TypeGroup } from "../data";
import { DEFAULT_FILTERS, useApp, type InfoKey } from "../store";
import { Accordion, Btn, Field, Page, spring, springBounce, Switch } from "../ui";
import { cn } from "../utils/cn";
import { Logo } from "./Chrome";
import { PayMarks } from "./Footer";

const TITLES: Record<InfoKey, string> = { visas: "Visas", tools: "Free tools", company: "Company", help: "Help", terms: "Terms & conditions", privacy: "Privacy policy", sources: "Official sources", cookies: "Cookie settings" };

const stagger = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { ...spring, delay: 0.05 + i * 0.05 } });

export function InfoPage({ k, z }: { k: InfoKey; z: number }) {
  const { pop } = useApp();
  return (
    <Page z={z} title={TITLES[k]} onBack={pop}>
      {k === "visas" && <Visas />}
      {k === "tools" && <Tools />}
      {k === "company" && <Company />}
      {k === "help" && <Help />}
      {k === "terms" && <Legal kind="terms" />}
      {k === "privacy" && <Legal kind="privacy" />}
      {k === "sources" && <Sources />}
      {k === "cookies" && <CookiePrefs />}
    </Page>
  );
}

const GROUP_INFO: Record<TypeGroup, { d: string; c: string }> = {
  "E-Visa": { d: "Apply fully online and receive your approval by email. No embassy visit needed.", c: "#1f6bff" },
  ETIAS: { d: "European travel authorisation to complete before you travel, linked to your passport.", c: "#0b3fae" },
  ETA: { d: "A quick electronic travel authorisation, usually decided in a few days or less.", c: "#10b981" },
  "Embassy Visa": { d: "Issued by an embassy or consulate. We prepare and expert-check your file.", c: "#ff7a1a" },
  "Visa Required": { d: "A visa must be obtained before travel. We guide you through every step.", c: "#8b5cf6" },
};

function Visas() {
  const { setFilters, setTab, resetNav, filters } = useApp();
  return (
    <div className="space-y-3">
      <p className="text-[14px] text-slate-600">Browse by visa type. Tap a category to filter destinations.</p>
      {TYPE_GROUPS.map((g, i) => {
        const n = COUNTRIES.filter((c) => typeGroup(c.type) === g).length;
        return (
          <motion.button key={g} {...stagger(i)} whileTap={{ scale: 0.97 }} onClick={() => { setFilters({ ...DEFAULT_FILTERS, types: [g] }); setTab("explore"); resetNav(); }} className="glass glass-press w-full rounded-[26px] p-4 text-left">
            <div className="flex items-center gap-3">
              <span className="tnum grid h-12 w-12 place-items-center rounded-[16px] text-[18px] font-extrabold text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,.5),0_6px_12px_-4px_rgba(0,0,0,.3)]" style={{ background: GROUP_INFO[g].c }}>{n}</span>
              <div className="flex-1"><p className="text-[17px] font-bold">{g}</p><p className="text-[12.5px] text-slate-500">{n} destinations</p></div>
              <ChevronRight className="text-slate-400" size={19} />
            </div>
            <p className="mt-2.5 text-[13.5px] leading-snug text-slate-600">{GROUP_INFO[g].d}</p>
          </motion.button>
        );
      })}
      {filters.types.length > 0 && <p className="text-center text-[12px] text-slate-500">Current filter: {filters.types.join(", ")}</p>}
    </div>
  );
}

/* ---------- Tools ---------- */
function Tools() {
  const [tab, setTab] = useState<"fee" | "passport" | "fx">("fee");
  const tabs = [["fee", "Fee calculator", Calculator], ["passport", "Passport check", CalendarCheck], ["fx", "Currency", ArrowRightLeft]] as const;
  return (
    <div>
      <div className="glass grid grid-cols-3 rounded-[20px] p-1">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} className="relative z-10 flex flex-col items-center gap-0.5 py-2.5">
            {tab === id && <motion.span layoutId="toolTab" transition={spring} className="glass glass-tint absolute inset-0 -z-10 rounded-[16px]" />}
            <Icon size={17} className={tab === id ? "text-white" : "text-slate-600"} />
            <span className={cn("text-[11.5px] font-semibold", tab === id && "text-white")}>{label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={spring} className="mt-4">
          {tab === "fee" && <FeeCalc />}
          {tab === "passport" && <PassportCheck />}
          {tab === "fx" && <Fx />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function FeeCalc() {
  const { fmt, passport } = useApp();
  const [id, setId] = useState("thailand");
  const [n, setN] = useState(1);
  const [express, setExpress] = useState(false);
  const c = COUNTRIES.find((x) => x.id === id)!;
  const base = Math.round(c.fee * passport.factor);
  const total = base * n + (express && base > 0 ? 1200 : 0);
  return (
    <div className="glass space-y-4 rounded-[26px] p-4">
      <Field label="Destination"><select className="field" value={id} onChange={(e) => setId(e.target.value)}>{COUNTRIES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      <Field label={`Travellers: ${n}`}><input type="range" min={1} max={6} value={n} style={{ ["--p" as string]: ((n - 1) / 5) * 100 + "%" }} onChange={(e) => setN(Number(e.target.value))} /></Field>
      <div className="flex items-center justify-between"><span className="text-[14.5px] font-semibold">Priority processing</span><Switch on={express} onChange={setExpress} /></div>
      <div className="rounded-[20px] bg-[#1f6bff]/10 p-4 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Estimated total · {c.type}</p>
        <motion.p key={total + fmt(0)} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springBounce} className="tnum text-[34px] font-extrabold text-[#1f6bff]">{fmt(total)}</motion.p>
        <p className="tnum text-[12px] text-slate-500">{fmt(base)} × {n}{express && base > 0 ? ` + ${fmt(1200)} priority` : ""}</p>
      </div>
    </div>
  );
}

function PassportCheck() {
  const [exp, setExp] = useState("");
  const [arr, setArr] = useState("");
  const res = useMemo(() => {
    if (!exp || !arr) return null;
    const need = new Date(arr); need.setMonth(need.getMonth() + 6);
    const e = new Date(exp);
    const ok = e >= need;
    const days = Math.round((e.getTime() - new Date(arr).getTime()) / 86400000);
    return { ok, days, need: need.toISOString().slice(0, 10) };
  }, [exp, arr]);
  return (
    <div className="glass space-y-4 rounded-[26px] p-4">
      <p className="text-[13.5px] text-slate-600">Most countries require your passport to be valid for at least 6 months after arrival.</p>
      <Field label="Passport expiry"><input type="date" className="field" value={exp} onChange={(e) => setExp(e.target.value)} /></Field>
      <Field label="Arrival date"><input type="date" className="field" value={arr} onChange={(e) => setArr(e.target.value)} /></Field>
      <AnimatePresence>
        {res && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={springBounce} className={cn("rounded-[20px] p-4", res.ok ? "bg-emerald-500/12 text-emerald-800" : "bg-red-500/10 text-red-700")}>
            <p className="text-[16px] font-bold">{res.ok ? "✓ Your passport meets the 6-month rule" : "✕ Passport may be rejected"}</p>
            <p className="tnum mt-1 text-[13px]">{res.ok ? `Valid ${res.days} days after arrival.` : `It must be valid until at least ${res.need}. Renew your passport before applying.`}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Fx() {
  const { currency, ratesLive } = useApp();
  const [amt, setAmt] = useState("10000");
  const bdt = Number(amt) || 0;
  return (
    <div className="glass rounded-[26px] p-4">
      <Field label="Amount in BDT"><input className="field tnum text-[20px] font-bold" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ""))} /></Field>
      <div className="mt-3 divide-y-[.5px] divide-slate-900/10">
        {CURRENCIES.filter((c) => c.code !== "BDT").map((c) => {
          const rate = c.code === currency.code ? currency.rate : c.rate;
          const v = bdt * rate;
          return (
            <div key={c.code} className="flex items-center justify-between py-2.5 text-[14.5px]">
              <span className="font-semibold">{c.code} <span className="text-[12px] font-normal text-slate-500">{c.name}</span></span>
              <span className="tnum font-bold">{c.symbol}{v.toLocaleString("en-US", { maximumFractionDigits: v > 1000 ? 0 : 2 })}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[11.5px] text-slate-500">{ratesLive ? "Live rates for the selected currency." : "Indicative rates."}</p>
    </div>
  );
}

/* ---------- Company ---------- */
function Company() {
  const { showToast } = useApp();
  const addr = "VisaHOBe Ltd, 29 Finsbury Circus, London EC2M 5QQ";
  return (
    <div className="space-y-4">
      <motion.div {...stagger(0)} className="glass rounded-[28px] p-5">
        <Logo size={40} />
        <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">VisaHOBe helps travellers from Bangladesh and across the world apply for visas, e-Visas, ETAs and ETIAS with clear fees, expert checks and real human support.</p>
        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          {[["42", "Destinations"], ["4.7★", "Trustpilot"], ["5", "Pay methods"]].map(([a, b]) => (
            <div key={b} className="rounded-[18px] bg-white/50 py-3"><p className="tnum text-[20px] font-extrabold text-[#1f6bff]">{a}</p><p className="text-[11px] font-medium text-slate-500">{b}</p></div>
          ))}
        </div>
      </motion.div>
      <motion.div {...stagger(1)} className="glass space-y-3.5 rounded-[26px] p-5 text-[14px]">
        <div className="flex gap-3"><Building2 size={19} className="shrink-0 text-[#1f6bff]" /><div><p className="font-bold">VisaHOBe Ltd</p><p className="text-slate-600">Company no. <b className="tnum">16414838</b></p></div></div>
        <div className="flex gap-3"><MapPin size={19} className="shrink-0 text-[#1f6bff]" /><div className="flex-1"><p className="font-bold">Registered office</p><p className="text-slate-600">29 Finsbury Circus, London EC2M 5QQ, United Kingdom</p></div>
          <button aria-label="Copy address" onClick={() => { navigator.clipboard?.writeText(addr); showToast("Address copied"); }} className="glass glass-press grid h-9 w-9 place-items-center rounded-full"><Copy size={15} /></button></div>
        <div className="flex gap-3"><ShieldCheck size={19} className="shrink-0 text-emerald-600" /><div><p className="font-bold">Independent & regulated data handling</p><p className="text-slate-600">ICO registered. Not affiliated with any government. Secure payments by Stripe.</p></div></div>
        <div><p className="mb-2 font-bold">Accepted payment methods</p><PayMarks /></div>
      </motion.div>
    </div>
  );
}

/* ---------- Help ---------- */
const HELP = [
  ["How do I apply?", "Pick a destination, tap “Start your application” and complete 6 quick steps: destination, traveller, dates & documents, expert review, payment and confirmation."],
  ["Can I save my progress?", "Yes. Your draft saves automatically and appears under Applications → Drafts. You can resume anytime."],
  ["How do I change currency or passport?", "Use the currency chip and the round flag in the top bar. Prices update instantly across the app."],
  ["How do I track my application?", "Open the Applications tab and enter your tracking ID, or tap the application in your list."],
  ["Which payment methods are accepted?", "Visa, Mastercard, American Express, Apple Pay and Google Pay — processed securely by Stripe."],
  ["What if I make a mistake?", "Our expert check catches many errors before payment. Contact us on WhatsApp quickly and we'll help correct your application."],
];
function Help() {
  const { push, replace } = useApp();
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => push({ kind: "page", page: "chat" })} className="glass glass-tint glass-press flex h-[88px] flex-col items-center justify-center gap-1.5 rounded-[24px] text-[14px] font-semibold text-white"><MessageCircle size={22} /> Live chat</button>
        <Btn variant="ink" onClick={() => replace({ kind: "sheet", sheet: "ai" })} className="h-[88px] flex-col gap-1.5 rounded-[24px] text-[14px]"><Sparkles size={22} /> Ask AI</Btn>
      </div>
      <a href="mailto:support@visahobe.com" className="glass glass-press flex items-center gap-3 rounded-[22px] p-4 text-[14.5px] font-semibold"><Mail size={18} className="text-[#1f6bff]" /> support@visahobe.com</a>
      <h2 className="pt-2 text-[19px]">Frequently asked questions</h2>
      <div className="space-y-2.5">{HELP.map(([q, a], i) => <Accordion key={q} q={q} a={a} defaultOpen={i === 0} />)}</div>
      <button onClick={() => push({ kind: "page", page: "info", key: "terms" })} className="w-full pt-1 text-center text-[13px] font-semibold text-[#1f6bff]">Read our Terms & conditions</button>
    </div>
  );
}

/* ---------- Legal ---------- */
const TERMS: [string, string][] = [
  ["1. Who we are", "VisaHOBe Ltd (company no. 16414838), 29 Finsbury Circus, London EC2M 5QQ, is a private company that provides visa application assistance. We are an independent company and are not affiliated with, endorsed by, or acting on behalf of any government or embassy."],
  ["2. Our service", "We help you prepare, expert-check and submit applications for visas, e-Visas, ETAs and ETIAS. You can apply directly with the relevant authority without our help; our fee covers form completion, document checks, support and tracking."],
  ["3. Decisions", "Approval is solely at the discretion of the issuing authority. We cannot guarantee approval, processing times or entry. Estimated processing times are indicative only."],
  ["4. Fees & payment", "Fees include government charges (where applicable), our service fee and expert check. Payments are processed securely by Stripe. Government fees are non-refundable once an application is filed."],
  ["5. Your responsibilities", "You must provide accurate, complete and truthful information. Passport validity, travel dates and documents must meet the destination's requirements. Providing false information may result in refusal."],
  ["6. Refunds", "If we cannot submit your application, or you cancel before expert review starts, our service fee may be refunded. Contact support with your tracking ID."],
  ["7. Liability", "To the extent permitted by law, VisaHOBe Ltd is not liable for refusals, delays, or costs arising from inaccurate information or changes in government rules."],
  ["8. Governing law", "These terms are governed by the laws of England and Wales."],
];
const PRIVACY: [string, string][] = [
  ["Data we collect", "Identity and passport details, contact information, travel dates, uploaded documents and payment confirmation tokens. Card numbers are handled by Stripe and never stored by us."],
  ["How we use it", "To prepare and submit your application, provide support and tracking, prevent fraud and meet legal obligations. With your consent we also use analytics and marketing cookies."],
  ["Who we share it with", "The issuing authority for your application, Stripe for payments, and service providers bound by confidentiality. We never sell personal data."],
  ["Retention", "We keep application data for as long as needed to provide the service and meet legal duties, then delete or anonymise it."],
  ["Your rights", "You can request access, correction, deletion or portability of your data and object to processing. VisaHOBe Ltd is registered with the UK Information Commissioner's Office (ICO)."],
  ["Contact", "support@visahobe.com · VisaHOBe Ltd, 29 Finsbury Circus, London EC2M 5QQ."],
];
function Legal({ kind }: { kind: "terms" | "privacy" }) {
  const rows = kind === "terms" ? TERMS : PRIVACY;
  return (
    <div className="space-y-2.5">
      <p className="mb-1 text-[12.5px] text-slate-500">Last updated: January 2026 · VisaHOBe Ltd · Company no. 16414838</p>
      {rows.map(([h, t], i) => (
        <motion.div key={h} {...stagger(i)}><Accordion q={h} a={t} defaultOpen={i === 0} /></motion.div>
      ))}
    </div>
  );
}

/* ---------- Official sources ---------- */
function Sources() {
  return (
    <div className="space-y-2.5">
      <p className="text-[13.5px] leading-snug text-slate-600">VisaHOBe is not a government site. Always verify entry requirements on the official websites below.</p>
      {OFFICIAL_SOURCES.map((s, i) => (
        <motion.a key={s.name} {...stagger(Math.min(i, 8))} whileTap={{ scale: 0.97 }} href={s.url} target="_blank" rel="noreferrer" className="glass glass-press flex items-center gap-3 rounded-[22px] p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#1f6bff]/12 text-[#1f6bff]"><ExternalLink size={17} /></span>
          <span className="min-w-0 flex-1 leading-tight"><span className="block text-[15px] font-bold">{s.name}</span><span className="block truncate text-[12.5px] text-slate-500">{s.site}</span></span>
          <ChevronRight size={17} className="text-slate-400" />
        </motion.a>
      ))}
    </div>
  );
}

/* ---------- Cookies ---------- */
function CookiePrefs() {
  const { cookies, setCookies, showToast, pop } = useApp();
  const [c, setC] = useState(cookies);
  const rows: { k: "necessary" | "analytics" | "marketing" | "personalization"; t: string; d: string }[] = [
    { k: "necessary", t: "Strictly necessary", d: "Keeps the app secure and remembers your currency, passport and drafts. Always on." },
    { k: "analytics", t: "Analytics", d: "Helps us understand which screens are useful so we can improve them." },
    { k: "personalization", t: "Personalisation", d: "Remembers preferences like saved destinations and recent searches." },
    { k: "marketing", t: "Marketing", d: "Measures our adverts and shows relevant offers on other sites." },
  ];
  return (
    <div className="space-y-3">
      <p className="text-[13.5px] text-slate-600">Choose which cookies VisaHOBe may use. You can change this at any time.</p>
      {rows.map((r, i) => (
        <motion.div key={r.k} {...stagger(i)} className="glass flex items-center gap-3 rounded-[22px] p-4">
          <div className="flex-1"><p className="text-[15px] font-bold">{r.t}</p><p className="mt-0.5 text-[12.5px] leading-snug text-slate-500">{r.d}</p></div>
          <Switch on={c[r.k]} disabled={r.k === "necessary"} onChange={(v) => setC({ ...c, [r.k]: v })} />
        </motion.div>
      ))}
      <div className="grid grid-cols-2 gap-2.5 pt-2">
        <Btn onClick={() => { const n = { necessary: true as const, analytics: false, marketing: false, personalization: false }; setC(n); setCookies(n); showToast("Non-essential cookies rejected"); pop(); }} className="h-12 rounded-[18px] text-[14.5px]">Reject all</Btn>
        <Btn onClick={() => { const n = { necessary: true as const, analytics: true, marketing: true, personalization: true }; setC(n); setCookies(n); showToast("All cookies accepted"); pop(); }} className="h-12 rounded-[18px] text-[14.5px]">Accept all</Btn>
      </div>
      <Btn variant="tint" onClick={() => { setCookies(c); showToast("Cookie preferences saved"); pop(); }} className="h-[52px] w-full rounded-[20px] text-[16px]">Save preferences</Btn>
    </div>
  );
}

export type { ReactNode };
