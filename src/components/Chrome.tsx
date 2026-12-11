import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Building2, Check, ChevronDown, ChevronRight, FileText, HelpCircle, LifeBuoy, LogOut, Menu, MessageCircle, Plane, Search, ShieldCheck, Cookie, Landmark, Wrench, User as UserIcon, X, Globe2, ClipboardList, Moon, Sun } from "lucide-react";
import { CURRENCIES, PASSPORTS } from "../data";
import { useApp, type InfoKey } from "../store";
import { Btn, Flag, IconBtn, Sheet, spring, springBounce, springSheet } from "../ui";
import { cn } from "../utils/cn";


export function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="glass glass-tint relative grid place-items-center overflow-hidden rounded-[12px]" style={{ width: size, height: size }}>
        <Plane size={size * 0.52} className="-rotate-45" strokeWidth={2.4} />
      </span>
      <span className="text-[19px] font-extrabold tracking-[-0.03em]">Visa<span className="text-[#1f6bff]">HOBe</span></span>
    </span>
  );
}

export function Header({ scrolled }: { scrolled: boolean }) {
  const { currency, passport, user, push, setCurrency, ratesLive, showToast, theme, toggleTheme } = useApp();
  const [open, setOpen] = useState(false);
  const initials = user ? user.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase() : "";
  return (
    <header className="sticky top-0 z-30 px-3 pb-2 pt-[max(10px,env(safe-area-inset-top))]">
      <motion.div
        animate={{ backgroundColor: scrolled ? "rgba(255,255,255,.62)" : "rgba(255,255,255,.34)" }}
        transition={spring}
        className="glass mx-auto flex w-full max-w-[1140px] items-center justify-between gap-1.5 rounded-[26px] py-1.5 pl-2 pr-1.5"
        style={{ backdropFilter: scrolled ? "blur(34px) saturate(200%)" : "blur(18px) saturate(180%)" }}
      >
        <Logo />
        <div className="flex items-center gap-1.5">
          <Btn onClick={() => setOpen((o) => !o)} aria-label="Change currency" aria-expanded={open} className="h-9 gap-1 rounded-full px-2.5 text-[12.5px]">
            <span className="tnum">{currency.code === "BDT" ? "৳" : currency.symbol.trim()}</span>
            <span className="tnum">{currency.code}</span>
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring}><ChevronDown size={13} /></motion.span>
          </Btn>
          <Btn onClick={() => push({ kind: "sheet", sheet: "passport" })} aria-label={`Passport: ${passport.name}`} className="h-9 w-9 rounded-full p-[3px]">
            <Flag iso={passport.iso} size={28} />
          </Btn>
          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={theme === "dark"}
            className="glass glass-press relative h-9 w-[54px] shrink-0 rounded-full p-[3px]"
          >
            <motion.span
              animate={{ x: theme === "dark" ? 18 : 0 }}
              transition={springBounce}
              className="grid h-[30px] w-[30px] place-items-center rounded-full bg-white shadow-[0_2px_6px_rgba(10,20,60,.35)]"
            >
              {theme === "dark" ? <Moon size={15} className="text-[#8fa6ff]" /> : <Sun size={15} className="text-[#f5a524]" />}
            </motion.span>
          </button>
          <IconBtn label="Account" onClick={() => push({ kind: "sheet", sheet: "profile" })} className="h-9 w-9">
            {user ? <span className="text-[12px] font-bold text-[#1f6bff]">{initials}</span> : <UserIcon size={17} />}
          </IconBtn>
          <IconBtn label="Open menu" onClick={() => push({ kind: "sheet", sheet: "drawer" })} className="h-9 w-9"><Menu size={18} /></IconBtn>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -6 }}
              transition={springBounce}
              style={{ transformOrigin: "88% 0%" }}
              className="glass glass-strong absolute right-3 top-[calc(100%-2px)] z-50 w-[268px] overflow-hidden rounded-[24px] p-1.5"
              role="listbox"
            >
              <div className="max-h-[340px] overflow-y-auto">
                {CURRENCIES.map((c, i) => (
                  <motion.button
                    key={c.code}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...spring, delay: i * 0.015 }}
                    onClick={() => { setCurrency(c.code); setOpen(false); showToast(`Prices now shown in ${c.code}`); }}
                    className={cn("flex w-full items-center gap-3 rounded-[18px] px-3 py-2.5 text-left active:bg-white/60", currency.code === c.code && "bg-[#1f6bff]/10")}
                    role="option" aria-selected={currency.code === c.code}
                  >
                    <Flag iso={c.iso} size={26} />
                    <span className="flex-1 leading-tight">
                      <span className="block text-[14px] font-bold">{c.code}</span>
                      <span className="block text-[11.5px] text-slate-500">{c.name}</span>
                    </span>
                    {currency.code === c.code && <Check size={17} className="text-[#1f6bff]" />}
                  </motion.button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 px-3 pb-1.5 pt-2 text-[11px] font-medium text-slate-500">
                <span className={cn("h-1.5 w-1.5 rounded-full", ratesLive ? "bg-emerald-500" : "bg-amber-400")} />
                {ratesLive ? "Live exchange rates" : "Indicative rates (live feed unavailable)"}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

export function PassportSheet({ z }: { z: number }) {
  const { passport, setPassport, pop, showToast } = useApp();
  const [q, setQ] = useState("");
  const list = PASSPORTS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet z={z} onClose={pop} title="Passport country" tall>
      <p className="mb-3 text-[13px] text-slate-500">Visa requirements and fees depend on your passport. Bangladesh is selected by default.</p>
      <div className="glass mb-3 flex items-center gap-2 rounded-[18px] px-3.5">
        <Search size={16} className="text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search passport country" className="h-11 flex-1 bg-transparent text-[15px] outline-none" />
      </div>
      <div className="space-y-1.5">
        {list.map((p, i) => (
          <motion.button
            key={p.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * 0.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setPassport(p.id); showToast(`Showing destinations for ${p.name} passport`); pop(); }}
            className={cn("glass glass-press flex w-full items-center gap-3 rounded-[20px] px-3.5 py-3 text-left", passport.id === p.id && "ring-2 ring-[#1f6bff]/60")}
          >
            <Flag iso={p.iso} size={32} />
            <span className="flex-1 text-[15px] font-semibold">{p.name}</span>
            {passport.id === p.id && <Check size={18} className="text-[#1f6bff]" />}
          </motion.button>
        ))}
        {list.length === 0 && <p className="py-8 text-center text-slate-500">No passports match “{q}”.</p>}
      </div>
      <p className="mt-4 text-[11.5px] leading-snug text-slate-500">Fees for non-Bangladesh passports are indicative until you start an application.</p>
    </Sheet>
  );
}

export function ProfileSheet({ z }: { z: number }) {
  const { user, setUser, saved, apps, pop, setTab, push, showToast, passport, currency } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const submit = () => {
    if (name.trim().length < 2) return setErr("Please enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Please enter a valid email address");
    setUser({ name: name.trim(), email: email.trim() });
    showToast(`Welcome, ${name.trim().split(" ")[0]}!`);
  };
  return (
    <Sheet z={z} onClose={pop} title={user ? "Your account" : "Sign in"}>
      <AnimatePresence mode="wait" initial={false}>
        {user ? (
          <motion.div key="in" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={spring} className="space-y-4">
            <div className="glass flex items-center gap-3.5 rounded-[24px] p-4">
              <span className="glass glass-tint grid h-14 w-14 place-items-center rounded-full text-[19px] font-bold">{user.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</span>
              <div className="min-w-0">
                <p className="truncate text-[17px] font-bold">{user.name}</p>
                <p className="truncate text-[13px] text-slate-500">{user.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[["Saved", saved.length], ["Applications", apps.length], ["Currency", currency.code]].map(([k, v]) => (
                <div key={k as string} className="glass rounded-[20px] p-3 text-center">
                  <p className="tnum text-[20px] font-bold">{v}</p>
                  <p className="text-[11px] font-medium text-slate-500">{k}</p>
                </div>
              ))}
            </div>
            <div className="glass flex items-center gap-3 rounded-[20px] p-3.5">
              <Flag iso={passport.iso} size={28} />
              <div className="flex-1"><p className="text-[12px] text-slate-500">Passport</p><p className="text-[15px] font-semibold">{passport.name}</p></div>
              <Btn onClick={() => { pop(); setTimeout(() => push({ kind: "sheet", sheet: "passport" }), 280); }} className="rounded-full px-3.5 py-1.5 text-[13px]">Change</Btn>
            </div>
            <div className="flex gap-2.5">
              <Btn onClick={() => { setTab("apps"); pop(); }} className="h-12 flex-1 rounded-[18px] text-[14px]"><ClipboardList size={16} /> Applications</Btn>
              <Btn onClick={() => { setTab("saved"); pop(); }} className="h-12 flex-1 rounded-[18px] text-[14px]"><Bookmark size={16} /> Saved</Btn>
            </div>
            <Btn onClick={() => { setUser(null); showToast("Signed out"); }} className="h-12 w-full rounded-[18px] text-[15px] text-red-600"><LogOut size={16} /> Sign out</Btn>
          </motion.div>
        ) : (
          <motion.div key="out" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={spring} className="space-y-3.5">
            <p className="text-[14px] text-slate-600">Create a free profile to sync saved destinations and track every application.</p>
            <input className="field" placeholder="Full name" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} autoComplete="name" />
            <input className="field" placeholder="Email address" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} autoComplete="email" />
            <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-[13px] font-medium text-red-500">{err}</motion.p>}</AnimatePresence>
            <Btn variant="tint" onClick={submit} className="h-[52px] w-full rounded-[20px] text-[16px]">Continue</Btn>
            <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-slate-500"><ShieldCheck size={13} /> Your details stay on this device in this demo.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  );
}

const MAIN: { key: InfoKey; label: string; sub: string; icon: typeof Globe2; tint: string }[] = [
  { key: "visas", label: "Visas", sub: "Browse by visa type", icon: Globe2, tint: "#1f6bff" },
  { key: "tools", label: "Free tools", sub: "Calculators & checkers", icon: Wrench, tint: "#8b5cf6" },
  { key: "company", label: "Company", sub: "About VisaHOBe Ltd", icon: Building2, tint: "#ff7a1a" },
  { key: "help", label: "Help", sub: "FAQs & support", icon: LifeBuoy, tint: "#10b981" },
];
const MORE: { key: InfoKey; label: string; icon: typeof Globe2 }[] = [
  { key: "sources", label: "Official sources", icon: Landmark },
  { key: "terms", label: "Terms & conditions", icon: FileText },
  { key: "privacy", label: "Privacy policy", icon: ShieldCheck },
  { key: "cookies", label: "Cookie settings", icon: Cookie },
];

export function DrawerSheet({ z }: { z: number }) {
  const { pop, replace, setTab } = useApp();
  return (
    <div className="absolute inset-0" style={{ zIndex: z }}>
      <motion.div className="absolute inset-0 bg-[#0b1230]/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={pop} />
      <motion.aside
        className="glass glass-strong absolute bottom-2 right-2 top-2 flex w-[84%] max-w-[340px] flex-col overflow-hidden rounded-[34px]"
        initial={{ x: "110%" }} animate={{ x: 0 }} exit={{ x: "110%" }} transition={springSheet}
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.6 }}
        onDragEnd={(_, i) => { if (i.offset.x > 90 || i.velocity.x > 500) pop(); }}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <Logo size={32} />
          <IconBtn label="Close menu" onClick={pop} className="h-9 w-9"><X size={17} /></IconBtn>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="space-y-2.5">
            {MAIN.map((m, i) => (
              <motion.button
                key={m.key}
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.08 + i * 0.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => replace({ kind: "page", page: "info", key: m.key })}
                className="glass glass-press flex w-full items-center gap-3.5 rounded-[24px] p-3 text-left"
              >
                <span className="grid h-11 w-11 place-items-center rounded-[15px] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,.55),0_6px_12px_-4px_rgba(0,0,0,.3)]" style={{ background: `linear-gradient(160deg, ${m.tint}, ${m.tint}cc)` }}><m.icon size={21} /></span>
                <span className="flex-1 leading-tight"><span className="block text-[16px] font-bold">{m.label}</span><span className="block text-[12px] text-slate-500">{m.sub}</span></span>
                <ChevronRight size={18} className="text-slate-400" />
              </motion.button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Btn onClick={() => { setTab("saved"); pop(); }} className="h-12 rounded-[18px] text-[13.5px]"><Bookmark size={15} /> Saved</Btn>
            <Btn onClick={() => { setTab("apps"); pop(); }} className="h-12 rounded-[18px] text-[13.5px]"><ClipboardList size={15} /> Applications</Btn>
          </div>
          <div className="glass mt-4 overflow-hidden rounded-[22px]">
            {MORE.map((m, i) => (
              <motion.button
                key={m.key}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.04 }}
                onClick={() => replace({ kind: "page", page: "info", key: m.key })}
                className={cn("flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-white/50", i > 0 && "border-t-[.5px] border-slate-900/10")}
              >
                <m.icon size={17} className="text-slate-500" />
                <span className="flex-1 text-[14.5px] font-medium">{m.label}</span>
                <ChevronRight size={16} className="text-slate-400" />
              </motion.button>
            ))}
          </div>
        </div>
        <div className="space-y-2 px-4 pb-5">
          <Btn variant="tint" onClick={() => replace({ kind: "page", page: "chat" })} className="h-12 w-full rounded-[18px] text-[14.5px]"><MessageCircle size={16} /> Live chat</Btn>
          <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-500"><HelpCircle size={12} /> VisaHOBe Ltd · Company no. 16414838</p>
        </div>
      </motion.aside>
    </div>
  );
}
