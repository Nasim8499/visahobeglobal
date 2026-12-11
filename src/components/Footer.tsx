import { motion } from "framer-motion";
import { Apple, Lock, MessageCircle, Play, Sparkles } from "lucide-react";
import { useApp, type InfoKey } from "../store";
import { Btn, spring } from "../ui";
import { Logo, WHATSAPP_URL } from "./Chrome";

export function Support() {
  const { push } = useApp();
  return (
    <section className="mt-8">
      <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={spring} className="glass overflow-hidden rounded-[30px] p-5">
        <h2 className="text-[21px]">Need a hand?</h2>
        <p className="mt-1 text-[14px] leading-snug text-slate-600">Our visa specialists reply on WhatsApp, or ask our AI assistant about eligibility, fees, processing times and documents.</p>
        <div className="mt-4 space-y-2.5">
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="glass glass-green glass-press flex h-[52px] items-center justify-center gap-2 rounded-[20px] text-[15.5px] font-semibold">
            <MessageCircle size={18} /> Chat on WhatsApp
          </a>
          <Btn variant="ink" onClick={() => push({ kind: "sheet", sheet: "ai" })} className="h-[52px] w-full rounded-[20px] text-[15.5px]">
            <Sparkles size={18} /> Ask AI about us
          </Btn>
        </div>
      </motion.div>
    </section>
  );
}

const LINKS: { key: InfoKey; label: string }[] = [
  { key: "visas", label: "Visas" },
  { key: "tools", label: "Free tools" },
  { key: "company", label: "Company" },
  { key: "help", label: "Help" },
  { key: "terms", label: "Terms" },
  { key: "privacy", label: "Privacy" },
  { key: "sources", label: "Official sources" },
  { key: "cookies", label: "Cookie settings" },
];

export function PayMarks() {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="grid h-7 w-[46px] place-items-center rounded-md bg-white text-[12px] font-extrabold italic tracking-tight text-[#1a1f71] shadow-[0_0_0_.5px_rgba(0,0,0,.15)]">VISA</span>
      <span className="grid h-7 w-[46px] place-items-center rounded-md bg-white shadow-[0_0_0_.5px_rgba(0,0,0,.15)]">
        <span className="relative h-4 w-7"><i className="absolute left-0 top-0 h-4 w-4 rounded-full bg-[#eb001b]" /><i className="absolute right-0 top-0 h-4 w-4 rounded-full bg-[#f79e1b]/90 mix-blend-multiply" /></span>
      </span>
      <span className="grid h-7 w-[46px] place-items-center rounded-md bg-[#2e77bb] text-[9px] font-extrabold leading-none tracking-tight text-white">AMERICAN<br />EXPRESS</span>
      <span className="flex h-7 items-center gap-0.5 rounded-md bg-black px-2 text-[11.5px] font-semibold text-white"><Apple size={12} fill="#fff" /> Pay</span>
      <span className="flex h-7 items-center gap-0.5 rounded-md bg-white px-2 text-[11.5px] font-semibold shadow-[0_0_0_.5px_rgba(0,0,0,.15)]"><b className="text-[#4285f4]">G</b> Pay</span>
    </div>
  );
}

export function Footer() {
  const { push, showToast } = useApp();
  const open = (key: InfoKey) => push({ kind: "page", page: "info", key });
  return (
    <footer className="mt-10 pb-28">
      <div className="glass rounded-[30px] p-5">
        <Logo />
        <div className="mt-4 grid grid-cols-2 gap-x-4">
          {LINKS.map((l) => (
            <motion.button key={l.key} whileTap={{ scale: 0.96, x: 3 }} onClick={() => open(l.key)} className="border-b-[.5px] border-slate-900/10 py-3 text-left text-[14px] font-medium">{l.label}</motion.button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[.1em] text-slate-500">Get the app</p>
        <div className="flex gap-2.5">
          <Btn variant="ink" onClick={() => showToast("VisaHOBe on the App Store — launching soon")} className="h-12 flex-1 justify-start gap-2 rounded-[16px] px-3 text-left" aria-label="Download on the App Store">
            <Apple size={24} fill="#fff" />
            <span className="leading-none"><span className="block text-[8.5px] font-medium opacity-80">Download on the</span><span className="block text-[15px] font-semibold">App Store</span></span>
          </Btn>
          <Btn variant="ink" onClick={() => showToast("VisaHOBe on Google Play — launching soon")} className="h-12 flex-1 justify-start gap-2 rounded-[16px] px-3 text-left" aria-label="Get it on Google Play">
            <Play size={22} fill="#34d399" stroke="#34d399" />
            <span className="leading-none"><span className="block text-[8.5px] font-medium uppercase opacity-80">Get it on</span><span className="block text-[15px] font-semibold">Google Play</span></span>
          </Btn>
        </div>

        <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[.1em] text-slate-500">Accepted payment methods</p>
        <PayMarks />
        <p className="mt-2.5 flex items-center gap-1.5 text-[12px] text-slate-600"><Lock size={12} /> Secure payments by Stripe · ICO registered</p>

        <div className="hairline my-5" />
        <p className="text-[12px] leading-relaxed text-slate-600">
          <b className="text-[#0b1230]">VisaHOBe Ltd</b> · Company no. 16414838 · 29 Finsbury Circus, London EC2M 5QQ.
          VisaHOBe is an independent company and is not affiliated with any government. Fees shown include government charges where applicable and our service fee.
        </p>
        <p className="mt-3 text-[11.5px] text-slate-500">© {new Date().getFullYear()} VisaHOBe Ltd. All rights reserved.</p>
      </div>
    </footer>
  );
}
