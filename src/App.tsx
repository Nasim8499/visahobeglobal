import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, ClipboardList, Compass, MessageCircle, Sparkles } from "lucide-react";
import { AppProvider, useApp, type Layer, type Tab } from "./store";
import { Wallpaper, spring, springBounce, springPage } from "./ui";
import { cn } from "./utils/cn";
import { Header, DrawerSheet, PassportSheet, ProfileSheet, WHATSAPP_URL } from "./components/Chrome";
import { Explore } from "./components/Explore";
import { FilterSheet } from "./components/FilterSheet";
import { CountryDetail } from "./components/CountryDetail";
import { ApplyFlow } from "./components/ApplyFlow";
import { AISheet } from "./components/AIAssistant";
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
      case "apply": return <ApplyFlow countryId={l.countryId} z={z} />;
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
    <motion.nav initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...springPage, delay: 0.3 }} className="absolute inset-x-4 bottom-[max(14px,env(safe-area-inset-bottom))] z-20">
      <div className="glass glass-strong grid grid-cols-3 rounded-[34px] p-1.5" style={{ background: "linear-gradient(160deg, rgba(255,255,255,.72), rgba(255,255,255,.45))" }}>
        {TABS.map((t) => {
          const active = tab === t.id;
          const n = badge(t.id);
          return (
            <motion.button key={t.id} whileTap={{ scale: 0.9 }} transition={springBounce} onClick={() => setTab(t.id)} className="relative z-10 flex flex-col items-center gap-0.5 rounded-[28px] py-2" aria-label={t.label} aria-current={active}>
              {active && <motion.span layoutId="tabPill" transition={spring} className="glass absolute inset-0 -z-10 rounded-[28px]" style={{ background: "linear-gradient(160deg, rgba(31,107,255,.2), rgba(31,107,255,.08))" }} />}
              <span className="relative">
                <t.icon size={22} className={active ? "text-[#1f6bff]" : "text-slate-600"} strokeWidth={active ? 2.5 : 2} />
                {n > 0 && <motion.span key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springBounce} className="tnum absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#ff3b30] px-1 text-[9.5px] font-bold text-white">{n}</motion.span>}
              </span>
              <span className={cn("text-[10.5px] font-semibold", active ? "text-[#1f6bff]" : "text-slate-600")}>{t.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}

function Fabs() {
  const { push } = useApp();
  return (
    <div className="absolute bottom-[calc(max(14px,env(safe-area-inset-bottom))+84px)] right-4 z-20 flex flex-col items-center gap-3">
      <motion.button
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...springBounce, delay: 0.6 }}
        whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.88 }}
        onClick={() => push({ kind: "sheet", sheet: "ai" })}
        aria-label="Ask AI about us"
        className="glass glass-ink grid h-12 w-12 place-items-center rounded-full"
      >
        <Sparkles size={20} />
      </motion.button>
      <motion.a
        href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...springBounce, delay: 0.7 }}
        whileHover={{ scale: 1.1, y: -3, boxShadow: "0 18px 30px -8px rgba(22,170,84,.7)" }} whileTap={{ scale: 0.88 }}
        className="glass glass-green pulse-ring grid h-[58px] w-[58px] place-items-center rounded-full"
      >
        <MessageCircle size={26} fill="#fff" />
      </motion.a>
    </div>
  );
}

function CookieBanner() {
  const { push, setCookies, showToast } = useApp();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("visahobe:cookieSeen")) return;
    const t = setTimeout(() => setShow(true), 1400);
    return () => clearTimeout(t);
  }, []);
  const close = () => { localStorage.setItem("visahobe:cookieSeen", "1"); setShow(false); };
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 200, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 200, opacity: 0 }} transition={springPage} className="glass glass-strong absolute inset-x-3 bottom-[calc(max(14px,env(safe-area-inset-bottom))+84px)] z-[25] rounded-[28px] p-4">
          <p className="text-[14.5px] font-bold">We value your privacy</p>
          <p className="mt-1 text-[12.5px] leading-snug text-slate-600">VisaHOBe uses cookies to keep the app working and, with your consent, to improve it.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => { close(); push({ kind: "page", page: "info", key: "cookies" }); }} className="glass glass-press h-10 flex-1 rounded-full text-[13.5px] font-semibold">Customise</button>
            <button onClick={() => { setCookies({ necessary: true, analytics: false, marketing: false, personalization: false }); close(); showToast("Non-essential cookies rejected"); }} className="glass glass-press h-10 flex-1 rounded-full text-[13.5px] font-semibold">Reject</button>
            <button onClick={() => { setCookies({ necessary: true, analytics: true, marketing: true, personalization: true }); close(); }} className="glass glass-tint h-10 flex-1 rounded-full text-[13.5px] font-semibold">Accept</button>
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

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = pos.current[tab] || 0;
  }, [tab]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-white/0 sm:h-[min(900px,calc(100dvh-32px))] sm:w-[420px] sm:rounded-[56px] sm:shadow-[0_0_0_10px_#12172e,0_0_0_11.5px_#3b4468,0_50px_100px_-20px_rgba(10,15,50,.7)]">
      <Wallpaper />
      <div
        ref={scroller}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden"
        onScroll={(e) => { const t = e.currentTarget.scrollTop; pos.current[tab] = t; setScrolled(t > 8); }}
      >
        <Header scrolled={scrolled} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 14, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ ...spring, opacity: { duration: 0.18 } }}>
            {tab === "explore" && <Explore />}
            {tab === "saved" && <SavedTab />}
            {tab === "apps" && <AppsTab />}
          </motion.div>
        </AnimatePresence>
      </div>

      <TabBar />
      <Fabs />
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
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_20%_10%,#5b7cff_0%,#2a2f6b_40%,#0b1030_100%)] sm:p-4">
        <Shell />
      </div>
    </AppProvider>
  );
}
