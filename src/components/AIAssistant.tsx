import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Sparkles } from "lucide-react";
import { COUNTRIES, docsFor, feeBreakdown, processingNote, speedOf, type Country } from "../data";
import { useApp } from "../store";
import { Sheet, spring, springBounce } from "../ui";
import { cn } from "../utils/cn";

interface Msg { id: number; role: "user" | "ai"; text: string; ids?: string[]; instant?: boolean }

const ALIASES: Record<string, string> = { uae: "united-arab-emirates", emirates: "united-arab-emirates", dubai: "united-arab-emirates", burma: "myanmar-burma", png: "papua-new-guinea", europe: "europe-etias", schengen: "europe-etias", etias: "europe-etias", eu: "europe-etias", "sri lanka": "sri-lanka", srilanka: "sri-lanka" };

function findCountries(q: string): Country[] {
  const s = q.toLowerCase();
  const out = new Set<Country>();
  COUNTRIES.forEach((c) => { const core = c.name.toLowerCase().replace(/\s*\(.*\)/, ""); if (new RegExp(`\\b${core}\\b`).test(s)) out.add(c); });
  Object.entries(ALIASES).forEach(([k, id]) => { if (new RegExp(`\\b${k}\\b`).test(s)) { const c = COUNTRIES.find((x) => x.id === id); if (c) out.add(c); } });
  return [...out].slice(0, 3);
}

export function useReply() {
  const { passport, fmt } = useApp();
  return (q: string): { text: string; ids?: string[] } => {
    const s = q.toLowerCase();
    const pp = passport.name;
    const found = findCountries(q);
    const has = (...w: string[]) => w.some((x) => new RegExp(x).test(s));
    const money = (c: Country) => fmt(Math.round(c.fee * passport.factor));

    if (found.length) {
      const text = found.map((c) => {
        const b = feeBreakdown(Math.round(c.fee * passport.factor));
        const docs = docsFor(c).filter((d) => d.required).map((d) => d.label.toLowerCase()).join(", ");
        const base = `**${c.name}** — ${c.type}. Valid **${c.validity}**, fee **${money(c)}** per traveller. ${processingNote(c)}.`;
        if (has("document", "need", "require", "bring")) return `${base}\nRequired documents: ${docs}.`;
        if (has("fee", "cost", "price", "charge", "how much")) return `${base}\nBreakdown: government ${fmt(b.gov)} · service ${fmt(b.service)} · expert check ${fmt(b.expert)}.`;
        if (has("how long", "process", "time", "days", "fast")) return `${base}\nPriority processing is available for an extra ${fmt(1200)} on paid routes.`;
        if (has("eligible", "can i", "allowed", "qualify")) return `${base}\nYes — ${pp} passport holders can apply through VisaHOBe. Your passport needs 6+ months validity and 2 blank pages.`;
        return `${base}\nRequired documents: ${docs}.`;
      }).join("\n\n");
      return { text, ids: found.map((c) => c.id) };
    }
    if (has("cheap", "lowest", "affordable", "free", "zero", "৳0", "no fee")) {
      const z = COUNTRIES.filter((c) => c.fee === 0);
      const ch = [...COUNTRIES].filter((c) => c.fee > 0).sort((a, b) => a.fee - b.fee).slice(0, 3);
      return { text: `Zero-fee routes: ${z.map((c) => `**${c.name}**`).join(", ")}.\nCheapest paid visas: ${ch.map((c) => `**${c.name}** (${money(c)})`).join(", ")}.`, ids: [...z, ...ch].slice(0, 4).map((c) => c.id) };
    }
    if (has("fastest", "quick", "urgent", "asap", "soon")) {
      const f = COUNTRIES.filter((c) => c.pMax <= 3 || c.prereg).slice(0, 5);
      return { text: `The quickest routes (up to ~3 days): ${f.map((c) => `**${c.name}**`).join(", ")}. Add **Priority** processing at checkout to jump our expert queue.`, ids: f.slice(0, 4).map((c) => c.id) };
    }
    if (has("safe", "secure", "legit", "trust", "scam", "real", "company", "who are", "government", "affiliat", "ico")) return { text: "VisaHOBe Ltd is a UK company (no. **16414838**) at 29 Finsbury Circus, London EC2M 5QQ. We're ICO registered, payments are processed by **Stripe**, and we're an independent service — not affiliated with any government. Every application is expert-checked before submission." };
    if (has("pay", "stripe", "apple pay", "google pay", "card", "visa card", "mastercard", "amex")) return { text: "We accept **Visa, Mastercard, American Express, Apple Pay and Google Pay**. Payments are encrypted and handled by Stripe — we never store card details. You can view prices in BDT, USD, EUR, GBP and more using the currency selector." };
    if (has("refund", "cancel", "money back")) return { text: "Government fees are non-refundable once your application is filed. If we can't submit your application, or you cancel before expert review begins, our service fee can be refunded. See **Terms** in the footer for full details." };
    if (has("track", "status", "where is my", "tracking")) return { text: "After payment you receive a tracking ID like **VH-26-123456**. Open the **Applications** tab (or the menu) and paste the ID to see each stage: received → document check → expert review → submitted → decision." };
    if (has("document", "paper", "need", "require", "checklist", "bring")) return { text: `Most applications need: a **passport bio-page scan** (valid 6+ months, 2 blank pages), a **passport-style photo**, a **return ticket**, **accommodation proof** and sometimes a **bank statement**. Embassy visas also need a signed form and employment letter. Tell me a country for its exact checklist.` };
    if (has("fee", "cost", "price", "charge", "how much", "expens")) return { text: `Fees depend on the destination and your ${pp} passport. They range from **${fmt(0)}** to **${fmt(30868)}** per traveller and include government charges (~68%), our service fee (~22%) and the expert check (~10%). Ask me about a specific country for exact numbers.` };
    if (has("process", "how long", "time", "days", "wait", "turnaround")) {
      const f = COUNTRIES.filter((c) => speedOf(c) === "fast").length;
      return { text: `Processing varies: **${f} destinations** are typically 1-5 days, most others 5-15, and embassy visas can take up to 30 days. ETIAS is usually decided within minutes. Add **Priority** at checkout to speed up our review.` };
    }
    if (has("eligib", "can i", "qualify", "allowed", "bangladesh", "passport")) return { text: `Yes — ${pp} passport holders can browse and apply for **${COUNTRIES.length} destinations**. Make sure your passport is valid 6+ months after arrival with two blank pages. Use the passport selector in the header to switch nationality.` };
    if (has("whatsapp", "contact", "human", "agent", "support", "call", "email", "talk")) return { text: "Open **Live chat** any time — the button floats above the tab bar, and the same chat is in the menu. It answers eligibility, fees, documents and work permits instantly." };
    if (has("hello", "hi\\b", "hey", "salam", "assalam")) return { text: `Hello! 👋 I can help with eligibility, fees, processing times and documents for ${pp} passport holders. Try asking about a country like **Thailand** or **Sri Lanka**.` };
    if (has("thank")) return { text: "You're welcome! Anything else I can help you with?" };
    return { text: "I can help with **eligibility, fees, processing times, documents, payments and tracking**. Try “Fees for Thailand”, “Documents for Uzbekistan” or “Which visas are free?”." };
  };
}

export const PROMPTS = ["Am I eligible?", "Processing times", "Visa fees", "Documents needed", "Free visas", "Fastest visas", "Is VisaHOBe safe?", "Fees for Thailand"];

export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <p key={i} className={i ? "mt-1.5" : ""}>
          {line.split(/(\*\*[^*]+\*\*)/g).map((p, j) => (p.startsWith("**") ? <b key={j}>{p.slice(2, -2)}</b> : <span key={j}>{p}</span>))}
        </p>
      ))}
    </>
  );
}

export function Typed({ text, instant, onTick }: { text: string; instant?: boolean; onTick: () => void }) {
  const [n, setN] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => { setN((v) => Math.min(text.length, v + 3)); onTick(); }, 16);
    return () => clearTimeout(t);
  }, [n, text, onTick]);
  return <Rich text={text.slice(0, n)} />;
}

export function AISheet({ z }: { z: number }) {
  const { pop, replace, passport } = useApp();
  const reply = useReply();
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, role: "ai", instant: true, text: `Hi, I'm the VisaHOBe assistant. Ask me about eligibility, fees, processing times or documents for ${passport.name} passport holders.` }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const scroll = () => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  useEffect(() => { scroll(); }, [msgs, typing]);

  const send = (t: string) => {
    const q = t.trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { id: idRef.current++, role: "user", text: q }]);
    setInput(""); setTyping(true);
    const r = reply(q);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { id: idRef.current++, role: "ai", ...r }]); }, 650 + Math.random() * 400);
  };

  return (
    <Sheet z={z} onClose={pop} tall title="Ask AI about us"
      footer={
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="glass flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about fees, documents, timing…" aria-label="Message" className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
          <motion.button whileTap={{ scale: 0.85 }} transition={springBounce} type="submit" disabled={!input.trim() || typing} aria-label="Send" className="glass glass-tint grid h-10 w-10 place-items-center rounded-full disabled:opacity-40"><ArrowUp size={19} strokeWidth={2.6} /></motion.button>
        </form>
      }
    >
      <div className="space-y-3 pb-2">
        {msgs.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={springBounce} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[86%] rounded-[22px] px-4 py-2.5 text-[14px] leading-relaxed", m.role === "user" ? "glass glass-tint rounded-br-md" : "glass rounded-bl-md")}>
              {m.role === "ai" ? <Typed text={m.text} instant={m.instant} onTick={scroll} /> : m.text}
              {m.ids && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {m.ids.map((id) => {
                    const c = COUNTRIES.find((x) => x.id === id)!;
                    return <button key={id} onClick={() => replace({ kind: "page", page: "country", countryId: id, origin: "ai" })} className="rounded-full bg-[#1f6bff]/12 px-3 py-1 text-[12px] font-semibold text-[#1f6bff]">View {c.name.replace(/\s*\(.*\)/, "")}</button>;
                  })}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {typing && (
          <div className="glass inline-flex gap-1 rounded-[20px] rounded-bl-md px-4 py-3.5">
            {[0, 1, 2].map((i) => <span key={i} className="dot-anim h-2 w-2 rounded-full bg-slate-500" style={{ animationDelay: `${i * 0.15}s` }} />)}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="sticky bottom-0 -mx-5 px-5 pb-1 pt-2">
        <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><Sparkles size={11} /> Quick questions</p>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {PROMPTS.map((p, i) => (
            <motion.button key={p} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.1 + i * 0.03 }} whileTap={{ scale: 0.93 }} onClick={() => send(p)} className="glass glass-press shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold">{p}</motion.button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
