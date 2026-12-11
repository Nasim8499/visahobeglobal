import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, ClipboardList, Compass, MessageCircle } from "lucide-react";
import { AppProvider, useApp, type Layer, type Tab } from "./store";
import { Wallpaper, spring, springBounce, springPage } from "./ui";
import { cn } from "./utils/cn";
import { Header, DrawerSheet, PassportSheet, ProfileSheet } from "./components/Chrome";
import { Explore } from "./components/Explore";
import { FilterSheet } from "./components/FilterSheet";
import { CountryDetail } from "./components/CountryDetail";
import { ApplyFlow } from "./components/ApplyFlow";
import { AISheet } from "./components/AIAssistant";
import { LiveChatPage } from "./components/LiveChat";
import { WorkVisaPage } from "./components/WorkVisa";
import { InfoPage } from "./components/InfoPages";
import { AppsTab, SavedTab, TrackPage } from "./components/Tracking";

function LayerView({ l, z }: { l: Layer; z: number }) {
  if (l.kind === "sheet") {
    switch (l.sheet) {
      case "drawer": return <DrawerSheet z={z} />;
      case "filter": return <FilterSheet z={z} />;
      case "ai": return <AISheet z={z} />;
      case "profile": return <ProfileSheet z={z} />;
      case "passport": return <PassportSheet z={z} />;
    }
  }
  if (l.kind === "page") {
    switch (l.page) {
      case "country": return <CountryDetail countryId={l.countryId} origin={l.origin} z={z} />;
      case "apply": return <ApplyFlow countryId={l.countryId} purpose={l.purpose} z={z} />;
      case "chat": return <LiveChatPage z={z} />;
      case "work": return <WorkVisaPage z={z} />;
      case "info": return <InfoPage k={l.key} z={z} />;
      case "track": return <TrackPage appId={l.appId} z={z} />;
    }
  }
  return null;
}

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: "explore", label: "Explore", icon: Compass },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "apps", label: "Applications", icon: ClipboardList },
];

function TabBar() {
  const { tab, setTab, saved, apps } = useApp();
  const badge = (id: Tab) => (id === "saved" ? saved.length : id === "apps" ? apps.length : 0);
  return (
    <motion.nav
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ...springPage, delay: 0.25 }}
      className="absolute inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-20 mx-auto max-w-[440px]"
    >
      <div className="glass glass-strong relative flex items-stretch gap-1 overflow-hidden rounded-[26px] p-1.5">
        <span className="pointer-events-none absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent" />
        {TABS.map((t) => {
          const active = tab === t.id;
          const n = badge(t.id);
          return (
            <motion.button
              key={t.id}
              whileTap={{ scale: 0.94 }}
              transition={springBounce}
              onClick={() => setTab(t.id)}
              className="relative z-10 flex flex-1 flex-col items-center gap-[3px] rounded-[20px] py-[7px]"
              aria-label={t.label}
              aria-current={active}
            >
              {active && (
                <motion.span
                  layoutId="tabPill"
                  transition={spring}
                  className="absolute inset-0 -z-10 rounded-[20px]"
                  style={{
                    background: "linear-gradient(160deg, rgba(64,132,255,.98), rgba(96,74,255,.96))",
                    boxShadow: "0 12px 24px -12px rgba(31,107,255,.95), inset 0 1px 0 rgba(255,255,255,.5)",
                  }}
                />
              )}
              <span className="relative">
                <t.icon size={20} className={active ? "text-white" : "text-slate-500"} strokeWidth={active ? 2.6 : 2} />
                {n > 0 && (
                  <motion.span
                    key={n}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={springBounce}
                    className="tnum absolute -right-2.5 -top-1.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-[#ff3b30] px-1 text-[9px] font-bold text-white ring-2 ring-white/70"
                  >
                    {n}
                  </motion.span>
                )}
              </span>
              <span className={cn("text-[10px] font-bold tracking-tight", active ? "text-white" : "text-slate-500")}>{t.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}

function LiveChatFab() {
  const { push } = useApp();
  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ ...springBounce, delay: 0.45 }}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.93 }}
      onClick={() => push({ kind: "page", page: "chat" })}
      aria-label="Live chat"
      className="glass glass-tint absolute bottom-[calc(max(12px,env(safe-area-inset-bottom))+78px)] right-4 z-20 flex h-12 items-center gap-2 rounded-full pl-3.5 pr-4 text-[13px] font-bold text-white md:right-6"
    >
      <MessageCircle size={18} />
      Live chat
      <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_2px_rgba(110,231,183,.8)]" />
    </motion.button>
  );
}

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2150);
    return () => clearTimeout(t);
  }, [onDone]);
  const word = "VisaHOBe".split("");
  return (
    <motion.div className="absolute inset-0 z-[400] overflow-hidden" exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }} transition={{ duration: 0.55, ease: [0.22, 0.8, 0.24, 1] }}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,#6b8bff_0%,#2a2f6b_45%,#0a0f2c_100%)]" />
      <motion.span className="absolute -left-16 top-10 h-56 w-56 rounded-full bg-[#7aa7ff] opacity-60 blur-[60px]" animate={{ x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
      <motion.span className="absolute -right-14 bottom-24 h-64 w-64 rounded-full bg-[#b58cff] opacity-50 blur-[70px]" animate={{ x: [0, -30, 0], y: [0, -40, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />

      <div className="relative flex h-full flex-col items-center justify-center px-8">
        <motion.div
          initial={{ scale: 0.5, opacity: 0, rotate: -18 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          className="relative grid h-[86px] w-[86px] place-items-center rounded-[26px] bg-white/15 ring-1 ring-white/40 backdrop-blur-xl"
          style={{ boxShadow: "0 20px 50px -18px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.7)" }}
        >
          <motion.span className="absolute inset-0 rounded-[26px] ring-1 ring-white/50" animate={{ scale: [1, 1.22, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} />
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none">
            <motion.path
              d="M3 11.5 21 4l-6.5 16-3.2-6.1L3 11.5Z"
              stroke="#fff"
              strokeWidth="1.7"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: "easeInOut", delay: 0.15 }}
            />
            <motion.path d="M11.3 13.9 21 4" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.75 }} />
          </svg>
        </motion.div>

        <div className="mt-6 flex items-end overflow-hidden">
          {word.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: 34, opacity: 0, filter: "blur(8px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              transition={{ delay: 0.35 + i * 0.055, type: "spring", stiffness: 320, damping: 26 }}
              className="text-[34px] font-extrabold tracking-[-0.05em] text-white"
            >
              {ch}
            </motion.span>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.5 }}
          className="mt-2 text-[12.5px] font-semibold uppercase tracking-[.28em] text-white/70"
        >
          Visas made simple
        </motion.p>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.35 }} className="mt-8 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-white/80" animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.15, 0.85] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.16 }} />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}

function CookieBanner() {
  const { push, setCookies, showToast } = useApp();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("visahobe:cookieSeen")) return;
    const t = setTimeout(() => setShow(true), 2600);
    return () => clearTimeout(t);
  }, []);
  const close = () => { localStorage.setItem("visahobe:cookieSeen", "1"); setShow(false); };
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 200, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 200, opacity: 0 }} transition={springPage} className="glass glass-strong absolute inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+80px)] z-[25] mx-auto max-w-[440px] rounded-[26px] p-4">
          <p className="text-[14px] font-bold">We value your privacy</p>
          <p className="mt-1 text-[12px] leading-snug text-slate-600">Cookies keep the app working and, with consent, help us improve it.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => { close(); push({ kind: "page", page: "info", key: "cookies" }); }} className="glass glass-press h-9 flex-1 rounded-full text-[12.5px] font-semibold">Customise</button>
            <button onClick={() => { setCookies({ necessary: true, analytics: false, marketing: false, personalization: false }); close(); showToast("Non-essential cookies rejected"); }} className="glass glass-press h-9 flex-1 rounded-full text-[12.5px] font-semibold">Reject</button>
            <button onClick={() => { setCookies({ necessary: true, analytics: true, marketing: true, personalization: true }); close(); }} className="glass glass-tint h-9 flex-1 rounded-full text-[12.5px] font-semibold">Accept</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shell() {
  const { tab, layers, toast } = useApp();
  const scroller = useRef<HTMLDivElement>(null);
  const pos = useRef<Record<string, number>>({ explore: 0, saved: 0, apps: 0 });
  const [scrolled, setScrolled] = useState(false);
  const [splash, setSplash] = useState(() => {
    try { return !sessionStorage.getItem("visahobe:splash"); } catch { return true; }
  });

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = pos.current[tab] || 0;
  }, [tab]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-white/0 sm:h-[min(940px,calc(100dvh-28px))] sm:w-full sm:max-w-[1180px] sm:rounded-[34px] sm:shadow-[0_0_0_1px_rgba(255,255,255,.4),0_40px_90px_-30px_rgba(6,10,40,.8)]">
      <Wallpaper />
      <div
        ref={scroller}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden"
        onScroll={(e) => { const t = e.currentTarget.scrollTop; pos.current[tab] = t; setScrolled(t > 8); }}
      >
        <Header scrolled={scrolled} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ ...spring, opacity: { duration: 0.16 } }}>
            {tab === "explore" && <Explore />}
            {tab === "saved" && <SavedTab />}
            {tab === "apps" && <AppsTab />}
          </motion.div>
        </AnimatePresence>
      </div>

      <TabBar />
      <LiveChatFab />
      <CookieBanner />

      <AnimatePresence>
        {layers.map((l, i) => <LayerView key={l.uid} l={l} z={30 + i * 10} />)}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div key={toast} initial={{ y: -60, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -40, opacity: 0, scale: 0.95 }} transition={springBounce} className="pointer-events-none absolute inset-x-0 top-[max(14px,env(safe-area-inset-top))] z-[300] flex justify-center px-6">
            <div className="glass glass-ink rounded-full px-5 py-3 text-[13.5px] font-semibold shadow-xl">{toast}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {splash && (
          <Splash
            onDone={() => {
              try { sessionStorage.setItem("visahobe:splash", "1"); } catch { /* ignore */ }
              setSplash(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="app-frame flex h-dvh w-full items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_20%_10%,#5b7cff_0%,#2a2f6b_40%,#0b1030_100%)] sm:p-3">
        <Shell />
      </div>
    </AppProvider>
  );
}
