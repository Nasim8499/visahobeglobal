import { useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Clock } from "lucide-react";
import { displayName, photo, processingNote, type Country } from "../data";
import { useApp } from "../store";
import { EUBadge, Flag, spring, springBounce } from "../ui";
import { cn } from "../utils/cn";

const regionTint: Record<string, string> = {
  Africa: "linear-gradient(135deg,#f6c177,#e0795e)",
  Asia: "linear-gradient(135deg,#7dd3c0,#4c8dd8)",
  Europe: "linear-gradient(135deg,#9bb5ff,#6b7de0)",
  "Middle East": "linear-gradient(135deg,#f3d18a,#d98c5f)",
  "Central Asia": "linear-gradient(135deg,#8fd0e8,#5c8fd6)",
  Oceania: "linear-gradient(135deg,#7fd6e6,#4d9be0)",
  Americas: "linear-gradient(135deg,#8fdc9f,#4aa86d)",
};

export function CountryCard({ c, i, origin }: { c: Country; i: number; origin: string }) {
  const { fmt, passport, saved, toggleSaved, push, showToast } = useApp();
  const [imgOk, setImgOk] = useState(true);
  const fee = Math.round(c.fee * passport.factor);
  const isSaved = saved.includes(c.id);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 22, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      transition={{ layout: spring, default: { ...spring, delay: Math.min(i, 9) * 0.04 } }}
      whileTap={{ scale: 0.965 }}
      onClick={() => push({ kind: "page", page: "country", countryId: c.id, origin })}
      className="glass glass-press flex h-full cursor-pointer flex-col rounded-[26px] p-1.5"
      role="button"
      aria-label={`${c.name} visa details`}
    >
      <motion.div
        layoutId={`hero-${origin}-${c.id}`}
        transition={spring}
        className="relative aspect-[4/3] w-full shrink-0 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,.2),0_8px_16px_-6px_rgba(20,30,80,.45)]"
        style={{ borderRadius: 20, background: regionTint[c.region] }}
      >
        {imgOk && (
          <img src={photo(c.img, 480, 360)} alt={`${c.name} destination`} loading="lazy" onError={() => setImgOk(false)} className="h-full w-full object-cover" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
        <div className="absolute left-2 top-2">
          {c.iso === "eu" ? <EUBadge size={28} /> : <span className="glass-dark inline-grid rounded-full p-[2px]"><Flag iso={c.iso} size={24} /></span>}
        </div>
        <motion.button
          whileTap={{ scale: 0.8 }}
          transition={springBounce}
          aria-label={isSaved ? "Remove bookmark" : "Save destination"}
          onClick={(e) => { e.stopPropagation(); toggleSaved(c.id); showToast(isSaved ? `${c.name} removed from saved` : `${c.name} saved`); }}
          className="glass-dark absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full"
        >
          <Bookmark size={15} fill={isSaved ? "#fff" : "none"} />
        </motion.button>
        <span className="glass-dark absolute bottom-2 left-2 rounded-full px-2 py-[3px] text-[10px] font-semibold tracking-wide">{c.region}</span>
      </motion.div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-2.5">
        <h3 className="flex min-h-[32px] items-start text-[12.5px] font-bold uppercase leading-[1.25] tracking-[-0.005em]">{displayName(c)}</h3>
        <dl className="mt-1.5 space-y-[5px] border-t-[.5px] border-slate-900/10 pt-2">
          <Row k="Type" v={c.type} />
          <Row k="Validity" v={c.validity} />
          <Row k="Fees" v={fmt(fee)} strong free={fee === 0} />
        </dl>
        <p className="mt-auto flex min-h-[30px] items-start gap-1 pt-2 text-[10.5px] font-medium leading-[1.3] text-slate-500">
          <Clock size={11} className="mt-[1px] shrink-0" />
          <span>{processingNote(c)}</span>
        </p>
      </div>
    </motion.article>
  );
}

function Row({ k, v, strong, free }: { k: string; v: string; strong?: boolean; free?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-1">
      <dt className="text-[9.5px] font-semibold uppercase tracking-[.08em] text-slate-500">{k}</dt>
      <dd className={cn("tnum text-right text-[12px] font-semibold", strong && "text-[13.5px] font-bold text-[#1f6bff]", free && "text-emerald-600")}>{v}</dd>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass h-[318px] rounded-[26px] p-1.5">
      <div className="skeleton aspect-[4/3] w-full rounded-[20px]" />
      <div className="space-y-2 px-2 pt-3">
        <div className="skeleton h-3.5 w-3/4 rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-2/3 rounded-full" />
      </div>
    </div>
  );
}
