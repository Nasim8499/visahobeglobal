import { useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, CalendarClock, CheckCircle2, ChevronLeft, FileCheck2, Info, MapPin, Share2, ShieldCheck, Timer, Wallet, Plane, ExternalLink } from "lucide-react";
import { byId, faqFor, feeBreakdown, OFFICIAL_SOURCES, photo, processingNote, requirementsFor, timelineFor, TYPE_LABEL, EXPRESS_FEE } from "../data";
import { useApp } from "../store";
import { Accordion, Btn, EUBadge, Flag, IconBtn, spring, springBounce, springPage, Wallpaper } from "../ui";

function Tile({ icon: Icon, k, v, i }: { icon: typeof Info; k: string; v: string; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.18 + i * 0.05 }} className="glass rounded-[22px] p-3.5">
      <span className="mb-2 grid h-8 w-8 place-items-center rounded-full bg-[#1f6bff]/12 text-[#1f6bff]"><Icon size={16} /></span>
      <p className="text-[10.5px] font-semibold uppercase tracking-[.09em] text-slate-500">{k}</p>
      <p className="tnum mt-0.5 text-[15px] font-bold leading-tight">{v}</p>
    </motion.div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 mt-8 text-[19px]">{children}</h2>;
}

export function CountryDetail({ countryId, z }: { countryId: string; origin?: string; z: number }) {
  const { passport, fmt, saved, toggleSaved, push, pop, drafts, showToast } = useApp();
  const c = byId(countryId);
  const [imgOk, setImgOk] = useState(true);
  const fee = Math.round(c.fee * passport.factor);
  const b = feeBreakdown(fee);
  const isSaved = saved.includes(c.id);
  const draft = drafts[c.id];
  const src = OFFICIAL_SOURCES.find((s) => s.name.toLowerCase().includes(c.name.toLowerCase().split(" (")[0]));

  const share = async () => {
    const text = `${c.name} visa for ${passport.name} passport holders — VisaHOBe`;
    try {
      if (navigator.share) await navigator.share({ title: "VisaHOBe", text, url: location.href });
      else { await navigator.clipboard.writeText(`${text} ${location.href}`); showToast("Link copied"); }
    } catch { /* cancelled */ }
  };

  const eligibility: { ok: boolean; text: string }[] = [
    { ok: true, text: c.type === "Embassy visa" || c.type === "Visa" || c.type === "Visa required" ? `${passport.name} passport holders can apply — a visa must be obtained before travel.` : `${passport.name} passport holders can apply online for the ${c.type}.` },
    { ok: true, text: "Passport valid for at least 6 months beyond your date of arrival, with 2 blank pages." },
    { ok: true, text: "Applicants under 18 need a parent or guardian to apply on their behalf." },
    { ok: fee === 0, text: fee === 0 ? "No government or service fee applies to this route." : `Total fee of ${fmt(fee)} per traveller covers government charges and expert checks.` },
    ...(c.prereg ? [{ ok: false, text: "ETIAS must be completed before you travel. Always confirm entry rules on official sources." }] : []),
  ];

  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ zIndex: z }} exit={{ opacity: 0, transition: { duration: 0.22 } }}>
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <Wallpaper />
      </motion.div>

      <div className="absolute inset-0 overflow-y-auto pb-32">
        {/* Hero (shared element) */}
        <div className="px-3 pt-[max(12px,env(safe-area-inset-top))]">
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...spring, opacity: { duration: 0.25 } }}
            className="relative h-[290px] w-full overflow-hidden shadow-[0_2px_4px_rgba(0,0,0,.2),0_22px_40px_-14px_rgba(20,30,90,.55)]"
            style={{ borderRadius: 32, background: "linear-gradient(135deg,#9bb5ff,#6b7de0)" }}
          >
            {imgOk && <img src={photo(c.img, 900, 640)} alt={`${c.name}`} onError={() => setImgOk(false)} className="h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-black/25" />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.12 }} className="absolute inset-x-4 bottom-4 text-white">
              <div className="mb-2 flex items-center gap-2">
                {c.iso === "eu" ? <EUBadge size={32} /> : <span className="glass-dark inline-grid rounded-full p-[2px]"><Flag iso={c.iso} size={28} /></span>}
                <span className="glass-dark rounded-full px-2.5 py-1 text-[11px] font-semibold">{c.type}</span>
                <span className="glass-dark flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"><MapPin size={11} /> {c.region}</span>
              </div>
              <h1 className="text-[30px] font-extrabold uppercase leading-[1.02] tracking-[-0.03em] [text-shadow:0_2px_14px_rgba(0,0,0,.5)]">{c.name}</h1>
            </motion.div>
          </motion.div>
        </div>

        {/* floating nav */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ...spring, delay: 0.1 }} className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-[max(24px,calc(env(safe-area-inset-top)+12px))]">
          <IconBtn label="Back" onClick={pop} className="glass-dark !border-white/50 text-white"><ChevronLeft size={22} /></IconBtn>
          <div className="flex gap-2">
            <IconBtn label="Share" onClick={share} className="glass-dark text-white"><Share2 size={17} /></IconBtn>
            <IconBtn label={isSaved ? "Remove bookmark" : "Save"} onClick={() => { toggleSaved(c.id); showToast(isSaved ? "Removed from saved" : "Saved to your list"); }} className="glass-dark text-white">
              <motion.span key={String(isSaved)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={springBounce}><Bookmark size={18} fill={isSaved ? "#fff" : "none"} /></motion.span>
            </IconBtn>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ...springPage, delay: 0.1 }} className="px-4 pt-4">
          <p className="text-[14px] leading-relaxed text-slate-600">{TYPE_LABEL[c.type]} for <b className="text-[#0b1230]">{passport.name}</b> passport holders. {processingNote(c)}.</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Tile i={0} icon={FileCheck2} k="Type" v={c.type} />
            <Tile i={1} icon={CalendarClock} k="Validity" v={c.validity} />
            <Tile i={2} icon={Timer} k="Processing" v={c.prereg ? "Pre-registration" : `${c.pMin}-${c.pMax} days`} />
            <Tile i={3} icon={Wallet} k="Fee / traveller" v={fmt(fee)} />
          </div>

          <H>Eligibility for {passport.name} passport holders</H>
          <div className="glass space-y-3 rounded-[24px] p-4">
            {eligibility.map((e, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.3 + i * 0.05 }} className="flex gap-3">
                {e.ok ? <CheckCircle2 size={19} className="mt-[1px] shrink-0 text-emerald-500" /> : <Info size={19} className="mt-[1px] shrink-0 text-amber-500" />}
                <p className="text-[13.5px] leading-snug">{e.text}</p>
              </motion.div>
            ))}
          </div>

          <H>Requirements</H>
          <ul className="glass divide-y-[.5px] divide-slate-900/10 rounded-[24px] px-4">
            {requirementsFor(c).map((r) => {
              const [t, h] = r.split(" — ");
              return (
                <li key={r} className="flex gap-3 py-3">
                  <FileCheck2 size={18} className="mt-0.5 shrink-0 text-[#1f6bff]" />
                  <div><p className="text-[14px] font-semibold leading-tight">{t}</p><p className="text-[12.5px] text-slate-500">{h}</p></div>
                </li>
              );
            })}
          </ul>

          <H>Fee breakdown</H>
          <div className="glass rounded-[24px] p-4">
            {[
              ["Government / authority fee", b.gov],
              ["VisaHOBe service fee", b.service],
              ["Expert document check", b.expert],
            ].map(([k, v]) => (
              <div key={k as string} className="flex items-center justify-between py-2 text-[14px]">
                <span className="text-slate-600">{k}</span><span className="tnum font-semibold">{fmt(v as number)}</span>
              </div>
            ))}
            <div className="hairline my-1.5" />
            <div className="flex items-center justify-between py-2">
              <span className="text-[15px] font-bold">Total per traveller</span>
              <span className="tnum text-[20px] font-extrabold text-[#1f6bff]">{fmt(fee)}</span>
            </div>
            {fee > 0 && <p className="text-[12px] text-slate-500">Optional: priority processing +{fmt(EXPRESS_FEE)} · Multiple entry +25%.</p>}
          </div>

          <H>Processing timeline</H>
          <div className="glass rounded-[24px] p-4">
            {timelineFor(c).map((s, i, arr) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...spring, delay: i * 0.05 }} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span className="glass glass-tint tnum grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold">{i + 1}</span>
                  {i < arr.length - 1 && <span className="my-1 w-[2px] flex-1 rounded bg-gradient-to-b from-[#1f6bff]/50 to-[#1f6bff]/10" />}
                </div>
                <div className="pb-5">
                  <p className="text-[14.5px] font-bold leading-tight">{s.title} <span className="tnum ml-1 rounded-full bg-[#1f6bff]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1f6bff]">{s.days}</span></p>
                  <p className="mt-1 text-[13px] leading-snug text-slate-600">{s.text}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <H>Frequently asked questions</H>
          <div className="space-y-2.5">
            {faqFor(c).map((f, i) => <Accordion key={f.q} q={f.q} a={f.a} defaultOpen={i === 0} />)}
          </div>

          <div className="glass mt-8 flex gap-3 rounded-[22px] p-4">
            <ShieldCheck size={20} className="shrink-0 text-emerald-600" />
            <p className="text-[12.5px] leading-relaxed text-slate-600">
              VisaHOBe is an independent service and not affiliated with any government. Entry rules change — confirm on{" "}
              {src ? <a href={src.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-[#1f6bff]">{src.site} <ExternalLink size={11} /></a> : "the official immigration website"}.
            </p>
          </div>
        </motion.div>
      </div>

      {/* sticky CTA */}
      <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ ...springPage, delay: 0.15 }} className="absolute inset-x-3 bottom-3 z-20 pb-[env(safe-area-inset-bottom)]">
        <div className="glass glass-strong flex items-center gap-3 rounded-[30px] p-2.5 pl-5">
          <div className="leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">From</p>
            <p className="tnum text-[20px] font-extrabold">{fmt(fee)}</p>
          </div>
          <Btn variant="tint" onClick={() => push({ kind: "page", page: "apply", countryId: c.id })} className="h-[54px] flex-1 rounded-[22px] text-[15.5px]">
            <Plane size={17} className="-rotate-45" /> {draft && draft.step < 5 ? "Resume application" : "Start your application"}
          </Btn>
        </div>
      </motion.div>
    </motion.div>
  );
}
