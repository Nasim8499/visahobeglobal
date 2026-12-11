import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Star } from "lucide-react";
import { REVIEWS } from "../data";
import { spring, Stars } from "../ui";

function ReviewCard({ r, i }: { r: (typeof REVIEWS)[number]; i: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.article
      initial={{ opacity: 0, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...spring, delay: i * 0.05 }}
      whileTap={{ scale: 0.985 }}
      className="glass w-[286px] shrink-0 snap-center self-start rounded-[26px] p-4"
    >
      <div className="flex items-center justify-between">
        <Stars n={r.rating} />
        <span className="text-[11.5px] text-slate-500">{r.date}</span>
      </div>
      <h3 className="mt-2.5 text-[15.5px] leading-snug">{r.title}</h3>
      <motion.div layout transition={spring}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={open ? "f" : "s"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
            {open ? r.full : r.short}
          </motion.p>
        </AnimatePresence>
      </motion.div>
      <button onClick={() => setOpen(!open)} className="mt-2 text-[13px] font-semibold text-[#1f6bff]">{open ? "Show less" : "Read full review"}</button>
      <div className="mt-3 flex items-center gap-2.5 border-t-[.5px] border-slate-900/10 pt-3">
        <span className="glass glass-tint grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold">{r.name[0]}</span>
        <div className="leading-tight"><p className="text-[13px] font-semibold">{r.name}</p><p className="text-[11.5px] text-slate-500">{r.place} · Verified</p></div>
      </div>
    </motion.article>
  );
}

export function Reviews() {
  return (
    <section className="mt-10">
      <h2 className="text-[22px]">What our customers say</h2>
      <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={spring} className="glass mt-3 flex items-center gap-4 rounded-[26px] p-4">
        <div className="flex flex-col items-center">
          <span className="tnum text-[38px] font-extrabold leading-none tracking-tight">4.7</span>
          <span className="mt-1 text-[11px] font-medium text-slate-500">out of 5</span>
        </div>
        <div className="h-12 w-px bg-slate-900/10" />
        <div className="flex-1">
          <p className="text-[18px] font-bold leading-tight">Excellent</p>
          <div className="mt-1.5"><Stars n={5} size={16} /></div>
          <p className="tnum mt-1.5 text-[12.5px] text-slate-600">4.7 out of 5 · 23 reviews</p>
        </div>
        <span className="flex items-center gap-1 text-[14px] font-bold"><Star size={16} fill="#00b67a" stroke="#00b67a" /> Trustpilot</span>
      </motion.div>
      <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 pt-1">
        {REVIEWS.map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
      </div>
      <a href="https://www.trustpilot.com/" target="_blank" rel="noreferrer" className="glass glass-press flex h-12 items-center justify-center gap-2 rounded-[20px] text-[14.5px] font-semibold">
        Read all reviews on Trustpilot <ExternalLink size={15} />
      </a>
    </section>
  );
}
