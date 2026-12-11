import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search, SlidersHorizontal, X, SearchX } from "lucide-react";
import { COUNTRIES, MAX_FEE } from "../data";
import { applyFilters, DEFAULT_FILTERS, filterCount, useApp } from "../store";
import { Btn, Flag, spring, springBounce } from "../ui";
import { CardSkeleton, CountryCard } from "./CountryCard";
import { Reviews } from "./Reviews";
import { WorkVisaSection } from "./WorkVisa";
import { Footer, Support } from "./Footer";
import { api, type LiveStats } from "../api";

let loadedFor = "";

function LiveStrip() {
  const [s, setS] = useState<LiveStats | null>(null);
  useEffect(() => { let on = true; api.stats().then((r) => { if (on && r) setS(r); }); return () => { on = false; }; }, []);
  if (!s) return null;
  const empty = s.applications === 0;
  return (
    <div className="glass-card mt-3 flex items-center justify-between gap-2 rounded-[20px] px-3.5 py-2">
      <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-emerald-600">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 pulse-ring" /> Live
      </span>
      {empty ? (
        <span className="text-[11.5px] font-semibold text-slate-600">Secure database connected</span>
      ) : (
        <>
          <span className="tnum text-[11.5px] font-semibold text-slate-600">{s.applications} applications</span>
          <span className="tnum text-[11.5px] font-semibold text-slate-600">{s.countries} destinations</span>
          <span className="tnum text-[11.5px] font-semibold text-slate-600">{s.last7} this week</span>
        </>
      )}
    </div>
  );
}

export function Explore() {
  const { query, setQuery, filters, setFilters, passport, push, fmt } = useApp();
  const [loading, setLoading] = useState(loadedFor !== passport.id);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    if (loadedFor === passport.id) return;
    setLoading(true);
    const t = setTimeout(() => { loadedFor = passport.id; setLoading(false); }, 750);
    return () => clearTimeout(t);
  }, [passport.id]);

  const results = useMemo(() => applyFilters(COUNTRIES, query, filters, passport.factor, passport.iso), [query, filters, passport]);
  const fc = filterCount(filters);

  const chips: { label: string; clear: () => void }[] = [
    ...filters.types.map((t) => ({ label: t, clear: () => setFilters({ ...filters, types: filters.types.filter((x) => x !== t) }) })),
    ...(filters.maxFee < MAX_FEE ? [{ label: `≤ ${fmt(filters.maxFee)}`, clear: () => setFilters({ ...filters, maxFee: MAX_FEE }) }] : []),
    ...(filters.speed !== "any" ? [{ label: `${filters.speed} processing`, clear: () => setFilters({ ...filters, speed: "any" }) }] : []),
    ...(filters.zeroOnly ? [{ label: `${fmt(0)} fee only`, clear: () => setFilters({ ...filters, zeroOnly: false }) }] : []),
    ...(filters.sort !== "recommended" ? [{ label: `Sort: ${filters.sort.replace("-", " ")}`, clear: () => setFilters({ ...filters, sort: "recommended" }) }] : []),
  ];

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 pb-4 md:px-6">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="pb-4 pt-3">
        <h1 className="text-[38px] font-extrabold leading-[1.0] tracking-[-0.045em] md:text-[44px]">Where to?</h1>
        <p className="mt-1 text-[13px] font-semibold uppercase tracking-[.12em] text-[#1f6bff]">Visas made simple</p>
      </motion.div>

      {/* Search */}
      <motion.div
        animate={{ scale: focus ? 1.015 : 1 }}
        transition={springBounce}
        className="glass flex items-center gap-2 rounded-[26px] py-1.5 pl-4 pr-1.5"
        style={focus ? { boxShadow: "0 12px 30px -16px rgba(40,50,120,.5), inset 0 1.5px 0 rgba(255,255,255,.98), inset 0 0 0 1px rgba(255,255,255,.9)" } : undefined}
      >
        <Search size={19} className="shrink-0 text-slate-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder="Where to? Search a country"
          aria-label="Search a country"
          className="h-11 min-w-0 flex-1 bg-transparent text-[16px] font-medium outline-none placeholder:text-slate-500/70"
        />
        <AnimatePresence>
          {query && (
            <motion.button initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={springBounce} onClick={() => setQuery("")} aria-label="Clear search" className="grid h-7 w-7 place-items-center rounded-full bg-slate-400/40 text-white">
              <X size={14} strokeWidth={3} />
            </motion.button>
          )}
        </AnimatePresence>
        <Btn variant={fc ? "tint" : "glass"} onClick={() => push({ kind: "sheet", sheet: "filter" })} aria-label="Open filters" className="relative h-11 w-11 rounded-full">
          <SlidersHorizontal size={18} />
          <AnimatePresence>
            {fc > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={springBounce} className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ff3b30] px-1 text-[10px] font-bold text-white shadow">{fc}</motion.span>
            )}
          </AnimatePresence>
        </Btn>
      </motion.div>

      {/* Passport chip */}
      <button onClick={() => push({ kind: "sheet", sheet: "passport" })} className="mt-3 flex items-center gap-2 text-[13px] font-medium text-slate-600">
        <Flag iso={passport.iso} size={20} />
        <span>Passport: <b className="text-[#0b1230]">{passport.name}</b></span>
        <ChevronDown size={14} />
      </button>

      <LiveStrip />

      {/* Destinations */}
      <section className="mt-5">
        <h2 className="text-[17px] font-bold uppercase tracking-[.06em] text-slate-500">Destinations</h2>
        <div className="mt-1.5 flex items-center justify-between">
          <p className="text-[13px] text-slate-600">
            <motion.b key={results.length} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springBounce} className="tnum inline-block text-[#0b1230]">{loading ? "…" : results.length}</motion.b> destinations
            {query && <> for “{query}”</>}
          </p>
          {(fc > 0 || query) && (
            <button onClick={() => { setFilters(DEFAULT_FILTERS); setQuery(""); }} className="text-[13px] font-semibold text-[#1f6bff]">Reset all</button>
          )}
        </div>

        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
              <div className="flex flex-wrap gap-2 pt-3">
                <AnimatePresence>
                  {chips.map((c) => (
                    <motion.button key={c.label} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={springBounce} onClick={c.clear} className="glass glass-tint flex items-center gap-1 rounded-full py-1.5 pl-3 pr-2 text-[12px] font-semibold capitalize">
                      {c.label} <X size={13} />
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          ) : results.length ? (
            <div className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence>
                {results.map((c, i) => <CountryCard key={c.id} c={c} i={i} origin="explore" />)}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={springBounce} className="glass flex flex-col items-center rounded-[28px] px-6 py-10 text-center">
              <span className="glass mb-3 grid h-16 w-16 place-items-center rounded-full"><SearchX size={28} className="text-slate-500" /></span>
              <p className="text-[18px] font-bold">No destinations found</p>
              <p className="mt-1 text-[14px] text-slate-600">Try a different country, visa type or relax your filters.</p>
              <Btn variant="tint" onClick={() => { setFilters(DEFAULT_FILTERS); setQuery(""); }} className="mt-5 h-11 rounded-full px-6 text-[14px]">Clear search & filters</Btn>
            </motion.div>
          )}
        </div>
      </section>

      <WorkVisaSection />

      <Reviews />
      <Support />
      <Footer />
    </div>
  );
}
