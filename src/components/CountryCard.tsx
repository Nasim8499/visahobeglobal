import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, MapPin } from "lucide-react";
import { displayName, photo, type Country, typeGroup } from "../data";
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

const typeTint: Record<string, string> = {
  "E-Visa": "bg-[#2f7bff]/90 text-white",
  ETIAS: "bg-[#5b6bff]/90 text-white",
  ETA: "bg-[#8b5cf6]/90 text-white",
  "Embassy Visa": "bg-[#f59e0b]/92 text-white",
  "Visa Required": "bg-white/25 text-white",
};

export function CountryCard({ c, i }: { c: Country; i: number; origin?: string }) {
  const { fmt, passport, saved, toggleSaved, push, showToast } = useApp();
  const [imgOk, setImgOk] = useState(true);
  const ref = useRef<HTMLElement>(null);
  const fee = Math.round(c.fee * passport.factor);
  const isSaved = saved.includes(c.id);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <motion.article
      ref={ref as never}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...spring, delay: Math.min(i, 11) * 0.03 }}
      whileTap={{ scale: 0.965 }}
      onClick={() => push({ kind: "page", page: "country", countryId: c.id, origin: "explore" })}
      className="group cv relative aspect-[3/4] w-full cursor-pointer"
      role="button"
      aria-label={`${c.name} visa details`}
    >
      <div
        ref={ref as never}
        onPointerMove={move}
        onPointerLeave={reset}
        className="tilt absolute inset-0 overflow-hidden rounded-[24px] shadow-[0_1px_2px_rgba(0,0,0,.2),0_14px_28px_-14px_rgba(20,30,80,.6)]"
        style={{ background: regionTint[c.region] }}
      >
      {imgOk && (
        <img
          src={photo(c.img, 520, 700)}
          alt={`${c.name} destination`}
          loading="lazy"
          decoding="async"
          onError={() => setImgOk(false)}
          className="card-img absolute inset-0 h-full w-full object-cover"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/25" />
      <div className="shine rounded-[24px]" />

      <div className="absolute left-2 top-2 flex items-center gap-1">
        {c.iso === "eu" ? <EUBadge size={24} /> : <span className="glass-dark inline-grid rounded-full p-[2px]"><Flag iso={c.iso} size={20} /></span>}
      </div>

      <motion.button
        whileTap={{ scale: 0.8 }}
        transition={springBounce}
        aria-label={isSaved ? "Remove bookmark" : "Save destination"}
        onClick={(e) => { e.stopPropagation(); toggleSaved(c.id); showToast(isSaved ? `${c.name} removed from saved` : `${c.name} saved`); }}
        className="glass-dark absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full"
      >
        <Bookmark size={13} fill={isSaved ? "#fff" : "none"} />
      </motion.button>

      <div className="absolute inset-x-0 bottom-0 p-2.5">
        <div className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wide text-white/75">
          <MapPin size={9} /> {c.region}
        </div>
        <h3 className="text-[13px] font-extrabold uppercase leading-[1.15] tracking-[-0.01em] text-white [text-shadow:0_1px_8px_rgba(0,0,0,.55)]">{displayName(c)}</h3>
        <div className="mt-1.5 flex items-center justify-between gap-1">
          <span className={cn("rounded-full px-1.5 py-[2px] text-[9px] font-bold uppercase tracking-wide backdrop-blur-sm", typeTint[typeGroup(c.type)])}>
            {c.type === "Visa required" ? "Visa" : c.type}
          </span>
          <span className="tnum rounded-full bg-white/95 px-2 py-[2.5px] text-[11px] font-extrabold leading-none text-[#0b1230] shadow-sm">
            {fee === 0 ? "Free" : fmt(fee)}
          </span>
        </div>
      </div>
      </div>
    </motion.article>
  );
}

export function CardSkeleton() {
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[24px] bg-white/45">
      <div className="skeleton absolute inset-0" />
    </div>
  );
}
