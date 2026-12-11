import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Sparkles } from "lucide-react";
import { useApp } from "../store";
import { Page, spring, springBounce } from "../ui";
import { PROMPTS, Typed, useReply } from "./AIAssistant";
import { cn } from "../utils/cn";

interface Msg { id: number; role: "user" | "ai"; text: string; instant?: boolean }

export function LiveChatPage({ z }: { z: number }) {
  const { pop, passport, push } = useApp();
  const reply = useReply();
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, role: "ai", instant: true, text: `Hi 👋 I'm your VisaHOBe live assistant. Ask me about eligibility, fees, documents or work permits for **${passport.name}** passport holders.` },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const asked = msgs.some((m) => m.role === "user");

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing]);

  const send = (t: string) => {
    const q = t.trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { id: idRef.current++, role: "user", text: q }]);
    setInput(""); setTyping(true);
    const r = reply(q);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: idRef.current++, role: "ai", text: r.text }]);
    }, 520 + Math.random() * 320);
  };

  return (
    <Page
      z={z}
      onBack={pop}
      title="Live chat"
      right={<span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600"><span className="h-2 w-2 rounded-full bg-emerald-500 pulse-ring" />Online</span>}
      footer={
        <div className="border-t border-white/50 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5">
          <div className="mx-auto w-full max-w-[820px]">
            <AnimatePresenceChips show={!asked} onPick={send} />
            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="glass flex items-center gap-2 rounded-[24px] py-1.5 pl-4 pr-1.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your visa…"
                aria-label="Message"
                className="h-11 min-w-0 flex-1 bg-transparent text-[15.5px] font-medium outline-none placeholder:text-slate-500/70"
              />
              <motion.button
                whileTap={{ scale: 0.86 }}
                transition={springBounce}
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full text-white transition-opacity", input.trim() ? "glass glass-tint" : "bg-slate-400/45")}
              >
                <ArrowUp size={19} strokeWidth={3} />
              </motion.button>
            </form>
          </div>
        </div>
      }
    >
      <div className="space-y-3 pb-2">
        <div className="glass-card flex items-center gap-2.5 rounded-[20px] px-3.5 py-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#4f8cff] to-[#7c5cff] text-white shadow-[0_6px_14px_-6px_rgba(31,107,255,.9)]"><Sparkles size={16} /></span>
          <div className="leading-tight">
            <p className="text-[13px] font-bold">VisaHOBe assistant</p>
            <p className="text-[11.5px] text-slate-500">Instant answers · no waiting</p>
          </div>
        </div>

        {msgs.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring}
            className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[86%] rounded-[22px] px-3.5 py-2.5 text-[14px] leading-relaxed",
                m.role === "user" ? "glass glass-tint rounded-br-[8px] text-white" : "glass-card rounded-bl-[8px] text-slate-700"
              )}
            >
              {m.role === "ai" ? <Typed text={m.text} instant={m.instant} onTick={() => endRef.current?.scrollIntoView({ block: "end" })} /> : m.text}
            </div>
          </motion.div>
        ))}

        {typing && (
          <div className="flex justify-start">
            <div className="glass-card flex items-center gap-1 rounded-[22px] rounded-bl-[8px] px-4 py-3">
              {[0, 1, 2].map((i) => <span key={i} className="dot-anim h-1.5 w-1.5 rounded-full bg-slate-500" style={{ animationDelay: `${i * 0.15}s` }} />)}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {["Work permit routes", "Fees for UAE", "Documents needed", "Track my application"].map((q) => (
            <button
              key={q}
              onClick={() => (q === "Work permit routes" ? push({ kind: "page", page: "work" }) : send(q))}
              className="glass-card rounded-full px-3 py-1.5 text-[12px] font-semibold text-slate-700"
            >
              {q}
            </button>
          ))}
        </div>
        <div ref={endRef} />
      </div>
    </Page>
  );
}

function AnimatePresenceChips({ show, onPick }: { show: boolean; onPick: (t: string) => void }) {
  if (!show) return null;
  return (
    <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
      {PROMPTS.slice(0, 5).map((p) => (
        <motion.button
          key={p}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPick(p)}
          className="glass-card shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold text-slate-700"
        >
          {p}
        </motion.button>
      ))}
    </div>
  );
}
