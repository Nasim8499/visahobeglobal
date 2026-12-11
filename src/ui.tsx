import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, type HTMLMotionProps } from "framer-motion";
import { ChevronDown, ChevronLeft, Star, X } from "lucide-react";
import { cn } from "./utils/cn";

// ---- tuned spring curves (stiffness / damping / mass) ----
export const spring = { type: "spring", stiffness: 380, damping: 32, mass: 0.9 } as const;
export const springSoft = { type: "spring", stiffness: 240, damping: 28, mass: 1 } as const;
export const springSheet = { type: "spring", stiffness: 320, damping: 34, mass: 1 } as const;
export const springPage = { type: "spring", stiffness: 300, damping: 35, mass: 1 } as const;
export const springBounce = { type: "spring", stiffness: 560, damping: 24, mass: 0.7 } as const;

export function Wallpaper() {
  return (
    <div className="wallpaper">
      <i style={{ width: 300, height: 300, left: -90, top: -40, background: "#7aa7ff" }} />
      <i style={{ width: 260, height: 260, right: -80, top: 220, background: "#ff9ecb", animationDelay: "-5s" }} />
      <i style={{ width: 320, height: 320, left: -60, top: 640, background: "#8be3ff", animationDelay: "-9s" }} />
      <i style={{ width: 240, height: 240, right: -40, top: 980, background: "#ffd59a", animationDelay: "-3s" }} />
    </div>
  );
}

type BtnVariant = "glass" | "tint" | "green" | "ink" | "plain";
export function Btn({ variant = "glass", className, children, ...rest }: HTMLMotionProps<"button"> & { variant?: BtnVariant }) {
  const v = { glass: "glass glass-press text-[#0b1230]", tint: "glass glass-tint", green: "glass glass-green", ink: "glass glass-ink", plain: "" }[variant];
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.02 }}
      transition={springBounce}
      className={cn("inline-flex items-center justify-center gap-2 font-semibold select-none disabled:opacity-50 disabled:pointer-events-none", v, className)}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function IconBtn({ className, children, label, ...rest }: HTMLMotionProps<"button"> & { label: string }) {
  return (
    <Btn aria-label={label} className={cn("h-10 w-10 rounded-full shrink-0", className)} {...rest}>
      {children}
    </Btn>
  );
}

export function Flag({ iso, size = 24, className }: { iso: string; size?: number; className?: string }) {
  const [err, setErr] = useState(false);
  return err ? (
    <span className={cn("inline-grid place-items-center rounded-full bg-white/70 text-[10px] font-bold uppercase", className)} style={{ width: size, height: size }}>{iso}</span>
  ) : (
    <img
      src={`https://flagcdn.com/w80/${iso}.png`}
      alt={`${iso.toUpperCase()} flag`}
      onError={() => setErr(true)}
      className={cn("rounded-full object-cover ring-[.5px] ring-black/10 shadow-[0_1px_2px_rgba(0,0,0,.25)]", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function EUBadge({ size = 28 }: { size?: number }) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return [50 + Math.sin(a) * 30, 50 - Math.cos(a) * 30];
  });
  return (
    <span className="glass-dark inline-grid place-items-center rounded-full p-[2px]" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full rounded-full">
        <circle cx="50" cy="50" r="50" fill="#0b3fae" />
        {stars.map(([x, y], i) => (
          <polygon key={i} fill="#ffd400" transform={`translate(${x} ${y}) scale(.9)`} points="0,-7 2,-2 7,-2 3,1.5 4.5,7 0,3.8 -4.5,7 -3,1.5 -7,-2 -2,-2" />
        ))}
      </svg>
    </span>
  );
}

export function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-[2px]">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="grid place-items-center rounded-[3px] p-[2px]" style={{ background: i <= n ? "#00b67a" : "#c9d0dd" }}>
          <Star size={size - 4} fill="#fff" stroke="#fff" />
        </span>
      ))}
    </span>
  );
}

export function Switch({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <motion.button
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      animate={{ backgroundColor: on ? "#34c759" : "rgba(120,130,160,.35)" }}
      className={cn("relative h-[31px] w-[51px] shrink-0 rounded-full shadow-[inset_0_1px_3px_rgba(0,0,0,.2)]", disabled && "opacity-60")}
    >
      <motion.span
        animate={{ x: on ? 22 : 2 }}
        whileTap={{ width: 34 }}
        transition={springBounce}
        className="absolute top-[2px] block h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,.3),0_0_0_.5px_rgba(0,0,0,.08)]"
        style={{ left: 0 }}
      />
    </motion.button>
  );
}

export function Accordion({ q, a, defaultOpen = false }: { q: string; a: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left">
        <span className="text-[14px] font-semibold leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring} className="shrink-0 text-slate-500"><ChevronDown size={18} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={springSoft} className="overflow-hidden">
            <div className="px-4 pb-4 text-[13.5px] leading-relaxed text-slate-600">{a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Full-screen page with spring slide transition + iOS-style edge-swipe back */
export function Page({ title, onBack, children, right, footer, z, noHeader, bare }: { title?: string; onBack: () => void; children: ReactNode; right?: ReactNode; footer?: ReactNode; z: number; noHeader?: boolean; bare?: boolean }) {
  const controls = useDragControls();
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ zIndex: z, boxShadow: "-20px 0 50px -20px rgba(20,30,80,.35)" }}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={springPage}
      drag="x"
      dragControls={controls}
      dragListener={false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0, right: 1 }}
      dragSnapToOrigin
      onDragEnd={(_, i) => { if (i.offset.x > 110 || i.velocity.x > 600) onBack(); }}
    >
      <Wallpaper />
      <div className="absolute left-0 top-0 bottom-0 z-50 w-4" style={{ touchAction: "pan-y" }} onPointerDown={(e) => controls.start(e)} />
      <div className="relative z-10 flex h-full flex-col">
        {!noHeader && (
          <div className="glass relative z-20 flex items-center gap-2 rounded-none border-x-0 border-t-0 px-3 pb-2.5 pt-[max(12px,env(safe-area-inset-top))]" style={{ borderRadius: 0 }}>
            <IconBtn label="Back" onClick={onBack}><ChevronLeft size={22} /></IconBtn>
            <h2 className="flex-1 truncate text-center text-[17px]">{title}</h2>
            <div className="flex w-10 justify-end">{right}</div>
          </div>
        )}
        <div className={cn("flex-1 overflow-y-auto", !bare && "px-4 pb-8 pt-4")}><div className="mx-auto w-full max-w-[880px]">{children}</div></div>
        {footer}
      </div>
    </motion.div>
  );
}

/** Bottom-up spring sheet with drag-to-dismiss */
export function Sheet({ onClose, title, children, footer, z, tall }: { onClose: () => void; title?: string; children: ReactNode; footer?: ReactNode; z: number; tall?: boolean }) {
  const controls = useDragControls();
  return (
    <div className="absolute inset-0" style={{ zIndex: z }}>
      <motion.div className="absolute inset-0 bg-[#0b1230]/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        className={cn("glass glass-strong absolute inset-x-0 bottom-0 flex flex-col rounded-t-[34px]", tall ? "h-[92%]" : "max-h-[90%]")}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={springSheet}
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 0.7 }}
        onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose(); }}
      >
        <div className="cursor-grab touch-none px-5 pb-2 pt-2.5" onPointerDown={(e) => controls.start(e)}>
          <div className="mx-auto h-[5px] w-10 rounded-full bg-slate-400/50" />
          {title && (
            <div className="mt-3 flex items-center justify-between">
              <h2 className="text-[20px]">{title}</h2>
              <IconBtn label="Close" onClick={onClose} className="h-8 w-8"><X size={16} /></IconBtn>
            </div>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-2">{footer}</div>}
      </motion.div>
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-[20px] leading-tight">{children}</h2>
      {right}
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-1 block text-[12px] font-medium text-red-500">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
