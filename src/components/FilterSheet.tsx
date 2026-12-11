import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { COUNTRIES, MAX_FEE, TYPE_GROUPS, type Speed, type TypeGroup } from "../data";
import { applyFilters, DEFAULT_FILTERS, useApp, type Filters } from "../store";
import { Btn, Sheet, spring, springBounce } from "../ui";
import { cn } from "../utils/cn";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      transition={springBounce}
      onClick={onClick}
      className={cn("glass glass-press flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold", active && "glass-tint")}
    >
      {active && <motion.span initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 14 }} transition={spring}><Check size={14} /></motion.span>}
      {children}
    </motion.button>
  );
}

const SPEEDS: { id: Speed; label: string; sub: string }[] = [
  { id: "any", label: "Any", sub: "All" },
  { id: "fast", label: "Fast", sub: "≤ 5 days" },
  { id: "standard", label: "Standard", sub: "6-15 days" },
  { id: "extended", label: "Extended", sub: "16+ days" },
];
const SORTS: { id: Filters["sort"]; label: string }[] = [
  { id: "recommended", label: "Recommended" },
  { id: "name", label: "Name A–Z" },
  { id: "fee-asc", label: "Fee: low to high" },
  { id: "fee-desc", label: "Fee: high to low" },
  { id: "validity", label: "Longest validity" },
  { id: "fastest", label: "Fastest processing" },
];

export function FilterSheet({ z }: { z: number }) {
  const { filters, setFilters, query, passport, fmt, pop } = useApp();
  const [d, setD] = useState<Filters>(filters);
  const count = useMemo(() => applyFilters(COUNTRIES, query, d, passport.factor, passport.iso).length, [d, query, passport]);
  const set = (p: Partial<Filters>) => setD((s) => ({ ...s, ...p }));
  const toggleType = (t: TypeGroup) => set({ types: d.types.includes(t) ? d.types.filter((x) => x !== t) : [...d.types, t] });
  const pct = (d.maxFee / MAX_FEE) * 100;

  return (
    <Sheet
      z={z}
      onClose={pop}
      title="Filters"
      tall
      footer={
        <div className="flex gap-3">
          <Btn onClick={() => setD(DEFAULT_FILTERS)} className="h-[52px] flex-1 rounded-[20px] text-[15px]"><RotateCcw size={16} /> Reset</Btn>
          <Btn variant="tint" onClick={() => { setFilters(d); pop(); }} className="h-[52px] flex-[1.7] rounded-[20px] text-[15px]">
            Show <motion.span key={count} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springBounce} className="tnum inline-block">{count}</motion.span> {count === 1 ? "result" : "results"}
          </Btn>
        </div>
      }
    >
      <div className="space-y-6 pb-2 pt-1">
        <section>
          <h3 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Visa type</h3>
          <div className="flex flex-wrap gap-2">
            {TYPE_GROUPS.map((t) => <Chip key={t} active={d.types.includes(t)} onClick={() => toggleType(t)}>{t}</Chip>)}
          </div>
        </section>

        <section>
          <div className="mb-1 flex items-baseline justify-between">
            <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">Maximum fee</h3>
            <span className="tnum text-[17px] font-bold text-[#1f6bff]">{d.maxFee >= MAX_FEE ? "Any" : fmt(d.maxFee)}</span>
          </div>
          <input type="range" min={0} max={MAX_FEE} step={100} value={d.maxFee} style={{ ["--p" as string]: pct + "%" }} onChange={(e) => set({ maxFee: Number(e.target.value), zeroOnly: false })} aria-label="Maximum fee in BDT" />
          <div className="mt-1 flex flex-wrap gap-2">
            {[3000, 7000, 10000].map((v) => <Chip key={v} active={d.maxFee === v} onClick={() => set({ maxFee: v, zeroOnly: false })}>Under {fmt(v)}</Chip>)}
          </div>
        </section>

        <section className="glass flex items-center justify-between rounded-[20px] px-4 py-3.5">
          <div>
            <p className="text-[15px] font-semibold">Zero-fee options only</p>
            <p className="text-[12.5px] text-slate-500">Show destinations with a {fmt(0)} fee</p>
          </div>
          <motion.button
            onClick={() => set({ zeroOnly: !d.zeroOnly, maxFee: MAX_FEE })}
            animate={{ backgroundColor: d.zeroOnly ? "#34c759" : "rgba(120,130,160,.35)" }}
            className="relative h-[31px] w-[51px] rounded-full shadow-[inset_0_1px_3px_rgba(0,0,0,.2)]"
            role="switch" aria-checked={d.zeroOnly} aria-label="Zero fee only"
          >
            <motion.span animate={{ x: d.zeroOnly ? 22 : 2 }} transition={springBounce} className="absolute left-0 top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,.3)]" />
          </motion.button>
        </section>

        <section>
          <h3 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Processing speed</h3>
          <div className="glass relative grid grid-cols-4 rounded-[18px] p-1">
            {SPEEDS.map((s) => (
              <button key={s.id} onClick={() => set({ speed: s.id })} className="relative z-10 py-2 text-center">
                {d.speed === s.id && <motion.span layoutId="speedPill" transition={spring} className="glass glass-tint absolute inset-0 -z-10 rounded-[14px]" />}
                <span className={cn("block text-[13px] font-semibold", d.speed === s.id && "text-white")}>{s.label}</span>
                <span className={cn("block text-[10px]", d.speed === s.id ? "text-white/80" : "text-slate-500")}>{s.sub}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wide text-slate-500">Sort by</h3>
          <div className="flex flex-wrap gap-2">
            {SORTS.map((s) => <Chip key={s.id} active={d.sort === s.id} onClick={() => set({ sort: s.id })}>{s.label}</Chip>)}
          </div>
        </section>
      </div>
    </Sheet>
  );
}
