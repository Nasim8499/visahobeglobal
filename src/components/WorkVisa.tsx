import { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Briefcase, Building2, ChevronRight, FileText, Send, Sparkles, Stamp, UserCheck } from "lucide-react";
import { byId, displayName, photo } from "../data";
import { useApp } from "../store";
import { Flag, Page, spring, springBounce } from "../ui";
import { cn } from "../utils/cn";

export const WORK_ROUTES = [
  { id: "united-arab-emirates", tag: "Employer sponsored", note: "Employment visa + Emirates ID" },
  { id: "australia", tag: "Skilled & sponsored", note: "Subclass 482 / 186 routes" },
  { id: "malaysia", tag: "Employment Pass", note: "EP I · II · III categories" },
  { id: "kazakhstan", tag: "Work permit", note: "Employer quota + invitation" },
];

const STEPS = [
  { icon: UserCheck, title: "Eligibility check", text: "Passport, age, experience and destination rules reviewed." },
  { icon: Briefcase, title: "Job offer", text: "Employer offer letter or contract with role and salary." },
  { icon: Building2, title: "Employer documents", text: "Trade licence, quota approval and sponsorship letter." },
  { icon: FileText, title: "Your documents", text: "Passport, photo, CV, police clearance, medical, degree." },
  { icon: Stamp, title: "Submit & track", text: "We file, then you follow every stage with your tracking ID." },
];

export function WorkVisaSection() {
  const { fmt, passport, push } = useApp();
  return (
    <section className="mt-7">
      <div className="mb-2.5 flex items-end justify-between">
        <div>
          <h2 className="text-[17px] font-bold uppercase tracking-[.06em] text-slate-500">Work visas</h2>
          <p className="mt-0.5 text-[12px] font-medium text-slate-500">Employer-sponsored routes, step by step</p>
        </div>
        <button onClick={() => push({ kind: "page", page: "work" })} className="flex items-center gap-0.5 text-[12.5px] font-bold text-[#1f6bff]">
          All <ChevronRight size={14} />
        </button>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {WORK_ROUTES.map((r, i) => {
          const c = byId(r.id);
          const fee = Math.round(c.fee * passport.factor);
          return (
            <motion.button
              key={r.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: i * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => push({ kind: "page", page: "work" })}
              className="relative aspect-[3/4] w-[42%] shrink-0 snap-start overflow-hidden rounded-[22px] text-left shadow-[0_1px_2px_rgba(0,0,0,.2),0_14px_28px_-14px_rgba(20,30,80,.6)] md:w-[220px]"
              aria-label={`${c.name} work visa`}
            >
              <img src={photo(c.img, 420, 560)} alt={`${c.name} work visa`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050a24]/92 via-[#050a24]/25 to-transparent" />
              <span className="absolute left-2 top-2 inline-grid rounded-full p-[2px] glass-dark"><Flag iso={c.iso} size={18} /></span>
              <span className="absolute right-2 top-2 rounded-full bg-[#1f6bff] px-1.5 py-[2px] text-[8.5px] font-extrabold uppercase tracking-wide text-white">Work</span>
              <div className="absolute inset-x-0 bottom-0 p-2.5">
                <p className="text-[11.5px] font-extrabold uppercase leading-tight text-white">{displayName(c)}</p>
                <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-white/70">{r.tag}</p>
                <p className="mt-1 text-[10.5px] font-bold text-white">{fee === 0 ? "Free" : fmt(fee)}</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

export function WorkVisaPage({ z }: { z: number }) {
  const { pop, push, fmt, passport } = useApp();
  const [pick, setPick] = useState(WORK_ROUTES[1].id);
  const c = byId(pick);
  const fee = Math.round(c.fee * passport.factor);

  return (
    <Page z={z} onBack={pop} title="Work visas" noHeader={false}>
      <div className="relative -mx-4 -mt-4 h-[220px] overflow-hidden md:mx-0 md:mt-0 md:rounded-[26px]">
        <img src={photo(c.img, 900, 560)} alt={`${c.name} work visa`} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050a24]/90 via-[#050a24]/25 to-transparent" />
        <div className="absolute inset-x-4 bottom-4">
          <p className="text-[10.5px] font-bold uppercase tracking-[.16em] text-white/70">Work permit</p>
          <h1 className="mt-1 text-[26px] font-extrabold uppercase leading-[1.05] tracking-[-0.02em] text-white">{displayName(c)}</h1>
          <p className="mt-1 text-[12px] font-semibold text-white/80">Employer-sponsored · {c.validity} validity</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { k: "Fee", v: fee === 0 ? "Free" : fmt(fee) },
          { k: "Steps", v: `${STEPS.length}` },
          { k: "Decision", v: `${c.pMin}–${c.pMax} d` },
        ].map((t) => (
          <div key={t.k} className="glass-card rounded-[18px] px-2 py-2.5 text-center">
            <p className="text-[9.5px] font-bold uppercase tracking-wide text-slate-500">{t.k}</p>
            <p className="tnum mt-0.5 text-[13px] font-extrabold text-[#0b1230]">{t.v}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-2.5 mt-6 text-[17px] font-bold uppercase tracking-[.06em] text-slate-500">Step by step</h2>
      <div className="space-y-2">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...spring, delay: 0.06 * i }}
            className="glass-card flex items-start gap-3 rounded-[20px] p-3"
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#4f8cff] to-[#7c5cff] text-white shadow-[0_6px_14px_-6px_rgba(31,107,255,.9)]">
              <s.icon size={16} />
              <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-white text-[9px] font-extrabold text-[#1f6bff] shadow">{i + 1}</span>
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold leading-tight">{s.title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-slate-500">{s.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <h2 className="mb-2.5 mt-6 text-[17px] font-bold uppercase tracking-[.06em] text-slate-500">Choose destination</h2>
      <div className="grid grid-cols-2 gap-2">
        {WORK_ROUTES.map((r) => {
          const cc = byId(r.id);
          const on = pick === r.id;
          return (
            <motion.button
              key={r.id}
              whileTap={{ scale: 0.97 }}
              transition={springBounce}
              onClick={() => setPick(r.id)}
              className={cn("glass-card flex items-center gap-2 rounded-[18px] p-2.5 text-left", on && "ring-2 ring-[#1f6bff]/70")}
            >
              <Flag iso={cc.iso} size={26} />
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-bold leading-tight">{displayName(cc)}</span>
                <span className="block text-[10px] font-semibold text-slate-500">{r.tag}</span>
              </span>
              {on && <BadgeCheck size={16} className="ml-auto shrink-0 text-[#1f6bff]" />}
            </motion.button>
          );
        })}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        transition={springBounce}
        onClick={() => push({ kind: "page", page: "apply", countryId: c.id, purpose: "Work permit" })}
        className="glass glass-tint mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-[22px] text-[15.5px] font-bold text-white"
      >
        <Send size={17} /> Start work visa application
      </motion.button>

      <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-snug text-slate-500">
        <Sparkles size={13} className="mt-0.5 shrink-0" />
        Work permits are issued by the destination government. We prepare, check and submit your file — approval is never guaranteed.
      </p>
    </Page>
  );
}
