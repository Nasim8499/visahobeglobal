export type VisaType = "ETIAS" | "Visa required" | "Embassy visa" | "E-Visa" | "Visa" | "ETA";
export type TypeGroup = "E-Visa" | "ETIAS" | "ETA" | "Embassy Visa" | "Visa Required";
export const TYPE_GROUPS: TypeGroup[] = ["E-Visa", "ETIAS", "ETA", "Embassy Visa", "Visa Required"];

export function typeGroup(t: VisaType): TypeGroup {
  if (t === "ETIAS") return "ETIAS";
  if (t === "ETA") return "ETA";
  if (t === "E-Visa") return "E-Visa";
  if (t === "Embassy visa") return "Embassy Visa";
  return "Visa Required";
}

export interface Country {
  id: string;
  name: string;
  iso: string;
  type: VisaType;
  validity: string;
  validityDays: number;
  fee: number; // BDT, per traveler
  pMin: number;
  pMax: number;
  prereg?: boolean;
  img: number;
  region: string;
}

// name, iso, type, validity, validityDays, fee(BDT), pMin, pMax, imgId, region
type Row = [string, string, VisaType, string, number, number, number, number, number, string];

const rows: Row[] = [
  ["Europe (ETIAS)", "eu", "ETIAS", "3 years", 1095, 7390, 0, 1, 41323442, "Europe"],
  ["Australia", "au", "Visa required", "365 days", 365, 16084, 1, 30, 33378301, "Oceania"],
  ["Bahrain", "bh", "E-Visa", "30 days", 30, 2924, 1, 5, 18131301, "Middle East"],
  ["Benin", "bj", "E-Visa", "90 days", 90, 6986, 1, 5, 39424999, "Africa"],
  ["Botswana", "bw", "Embassy visa", "90 days", 90, 3574, 5, 30, 39464990, "Africa"],
  ["Burkina Faso", "bf", "Embassy visa", "90 days", 90, 7311, 5, 15, 39740998, "Africa"],
  ["Cambodia", "kh", "E-Visa", "30 days", 30, 3899, 1, 5, 968695, "Asia"],
  ["Cameroon", "cm", "Embassy visa", "90 days", 90, 22582, 5, 30, 32129164, "Africa"],
  ["Djibouti", "dj", "E-Visa", "30 days", 30, 2924, 1, 5, 712392, "Africa"],
  ["Equatorial Guinea", "gq", "E-Visa", "90 days", 90, 9098, 3, 10, 1189479, "Africa"],
  ["Ethiopia", "et", "E-Visa", "90 days", 90, 7636, 1, 5, 31399694, "Africa"],
  ["Gabon", "ga", "E-Visa", "90 days", 90, 0, 1, 5, 14020822, "Africa"],
  ["Guinea", "gn", "E-Visa", "90 days", 90, 9910, 3, 10, 18875371, "Africa"],
  ["Indonesia", "id", "E-Visa", "30 days", 30, 7473, 1, 5, 16156054, "Asia"],
  ["Kazakhstan", "kz", "Visa", "30 days", 30, 9748, 5, 15, 16796300, "Central Asia"],
  ["Kyrgyzstan", "kg", "E-Visa", "60 days", 60, 6336, 1, 5, 41431273, "Central Asia"],
  ["Madagascar", "mg", "E-Visa", "90 days", 90, 1300, 1, 5, 37943870, "Africa"],
  ["Malawi", "mw", "E-Visa", "90 days", 90, 6499, 1, 5, 36647555, "Africa"],
  ["Malaysia", "my", "E-Visa", "30 days", 30, 2924, 1, 10, 4239543, "Asia"],
  ["Mauritania", "mr", "E-Visa", "30 days", 30, 0, 1, 5, 24246462, "Africa"],
  ["Moldova", "md", "Visa", "90 days", 90, 10885, 5, 30, 1028896, "Europe"],
  ["Myanmar (Burma)", "mm", "E-Visa", "30 days", 30, 6174, 1, 5, 10615325, "Asia"],
  ["Nepal", "np", "Visa", "90 days", 90, 0, 1, 3, 41267440, "Asia"],
  ["Nigeria", "ng", "Embassy visa", "90 days", 90, 30868, 5, 30, 20011195, "Africa"],
  ["Oman", "om", "E-Visa", "30 days", 30, 6336, 1, 5, 32398256, "Middle East"],
  ["Pakistan", "pk", "E-Visa", "90 days", 90, 5686, 1, 10, 40483708, "Asia"],
  ["Papua New Guinea", "pg", "ETA", "60 days", 60, 6011, 1, 5, 18875371, "Oceania"],
  ["Qatar", "qa", "ETA", "30 days", 30, 3412, 1, 3, 19664340, "Middle East"],
  ["Sierra Leone", "sl", "E-Visa", "90 days", 90, 9748, 3, 10, 16156054, "Africa"],
  ["Somalia", "so", "E-Visa", "90 days", 90, 7961, 1, 5, 712392, "Africa"],
  ["South Sudan", "ss", "Embassy visa", "90 days", 90, 14622, 5, 15, 39424999, "Africa"],
  ["Sri Lanka", "lk", "ETA", "30 days", 30, 2599, 1, 3, 37943870, "Asia"],
  ["Suriname", "sr", "Visa required", "90 days", 90, 10235, 5, 30, 32129164, "Americas"],
  ["Tajikistan", "tj", "E-Visa", "60 days", 60, 3574, 1, 5, 41267440, "Central Asia"],
  ["Tanzania", "tz", "E-Visa", "90 days", 90, 6661, 1, 10, 39740998, "Africa"],
  ["Thailand", "th", "E-Visa", "60 days", 60, 4874, 3, 10, 4318401, "Asia"],
  ["Togo", "tg", "E-Visa", "15 days", 15, 7798, 1, 3, 36647555, "Africa"],
  ["Uganda", "ug", "E-Visa", "90 days", 90, 7473, 1, 5, 31399694, "Africa"],
  ["United Arab Emirates", "ae", "Visa", "60 days", 60, 6661, 1, 5, 5577693, "Middle East"],
  ["Uzbekistan", "uz", "E-Visa", "30 days", 30, 2437, 1, 3, 19439173, "Central Asia"],
  ["Zambia", "zm", "E-Visa", "180 days", 180, 3249, 1, 10, 1189479, "Africa"],
  ["Zimbabwe", "zw", "E-Visa", "90 days", 90, 3737, 1, 5, 14020822, "Africa"],
];

export const COUNTRIES: Country[] = rows.map(([name, iso, type, validity, validityDays, fee, pMin, pMax, img, region]) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, ""),
  name,
  iso,
  type,
  validity,
  validityDays,
  fee,
  pMin,
  pMax,
  prereg: iso === "eu",
  img,
  region,
}));

export const MAX_FEE = Math.max(...COUNTRIES.map((c) => c.fee));
export const byId = (id: string) => COUNTRIES.find((c) => c.id === id)!;

export const photo = (id: number, w = 640, h = 480) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=${h}&w=${w}`;

export type Speed = "any" | "fast" | "standard" | "extended";
export const speedOf = (c: Country): Exclude<Speed, "any"> => (c.pMax <= 5 ? "fast" : c.pMax <= 15 ? "standard" : "extended");

export const processingNote = (c: Country) =>
  c.prereg ? "Pre-registration · Complete before travel" : `Typical processing ${c.pMin}-${c.pMax} days`;

export const displayName = (c: Country) => c.name.toUpperCase();

// ---------- Currencies ----------
export interface Currency { code: string; symbol: string; name: string; rate: number; iso: string }
export const CURRENCIES: Currency[] = [
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", rate: 1, iso: "bd" },
  { code: "USD", symbol: "$", name: "US Dollar", rate: 0.0082, iso: "us" },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.0071, iso: "eu" },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.0061, iso: "gb" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 0.69, iso: "in" },
  { code: "AED", symbol: "AED ", name: "UAE Dirham", rate: 0.0301, iso: "ae" },
  { code: "SAR", symbol: "SAR ", name: "Saudi Riyal", rate: 0.0307, iso: "sa" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", rate: 0.0347, iso: "my" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", rate: 0.0106, iso: "sg" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rate: 0.0125, iso: "au" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 0.0113, iso: "ca" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", rate: 1.27, iso: "jp" },
];

// ---------- Passports ----------
export interface Passport { id: string; name: string; iso: string; factor: number }
export const PASSPORTS: Passport[] = [
  { id: "bd", name: "Bangladesh", iso: "bd", factor: 1 },
  { id: "in", name: "India", iso: "in", factor: 0.96 },
  { id: "pk", name: "Pakistan", iso: "pk", factor: 1.08 },
  { id: "lk", name: "Sri Lanka", iso: "lk", factor: 0.94 },
  { id: "np", name: "Nepal", iso: "np", factor: 0.95 },
  { id: "id", name: "Indonesia", iso: "id", factor: 0.92 },
  { id: "my", name: "Malaysia", iso: "my", factor: 0.9 },
  { id: "ph", name: "Philippines", iso: "ph", factor: 0.97 },
  { id: "ng", name: "Nigeria", iso: "ng", factor: 1.12 },
  { id: "ae", name: "United Arab Emirates", iso: "ae", factor: 0.85 },
  { id: "gb", name: "United Kingdom", iso: "gb", factor: 0.88 },
  { id: "us", name: "United States", iso: "us", factor: 0.9 },
  { id: "ca", name: "Canada", iso: "ca", factor: 0.9 },
  { id: "au", name: "Australia", iso: "au", factor: 0.9 },
  { id: "de", name: "Germany", iso: "de", factor: 0.86 },
];

// ---------- Per-type content ----------
export const TYPE_LABEL: Record<VisaType, string> = {
  ETIAS: "European travel authorisation (ETIAS)",
  "Visa required": "Visa required before travel",
  "Embassy visa": "Visa issued by embassy / consulate",
  "E-Visa": "Electronic visa (e-Visa)",
  Visa: "Visa",
  ETA: "Electronic Travel Authorisation (ETA)",
};

export interface DocItem { id: string; label: string; hint: string; required: boolean }

const baseDocs: DocItem[] = [
  { id: "passport", label: "Passport bio page", hint: "Colour scan, valid 6+ months with 2 blank pages", required: true },
  { id: "photo", label: "Passport-style photo", hint: "White background, 35×45 mm, taken in the last 6 months", required: true },
];

export function docsFor(c: Country): DocItem[] {
  switch (c.type) {
    case "ETIAS":
    case "ETA":
      return [
        ...baseDocs,
        { id: "email", label: "Email confirmation access", hint: "Your authorisation is delivered by email", required: true },
        { id: "travel", label: "Travel plan / first address", hint: "Planned first night's accommodation", required: false },
      ];
    case "E-Visa":
      return [
        ...baseDocs,
        { id: "ticket", label: "Return / onward ticket", hint: "Confirmed or reserved itinerary", required: true },
        { id: "hotel", label: "Accommodation booking", hint: "Hotel booking or host invitation", required: true },
        { id: "funds", label: "Bank statement", hint: "Last 3 months, showing sufficient funds", required: false },
      ];
    default:
      return [
        ...baseDocs,
        { id: "form", label: "Signed application form", hint: "We prepare it — you sign it", required: true },
        { id: "ticket", label: "Return / onward ticket", hint: "Confirmed or reserved itinerary", required: true },
        { id: "hotel", label: "Accommodation / invitation letter", hint: "Hotel booking or invitation", required: true },
        { id: "funds", label: "Bank statement (3 months)", hint: "Showing sufficient funds for the trip", required: true },
        { id: "employ", label: "Employment / NOC letter", hint: "Employer letter or business registration", required: false },
      ];
  }
}

export function requirementsFor(c: Country): string[] {
  const d = docsFor(c).map((x) => `${x.label} — ${x.hint}`);
  return d;
}

export function feeBreakdown(base: number) {
  const gov = Math.round(base * 0.68);
  const service = Math.round(base * 0.22);
  const expert = base - gov - service;
  return { gov, service, expert };
}

export const EXPRESS_FEE = 1200;
export const MULTI_FACTOR = 0.25;

export interface TimelineStep { title: string; days: string; text: string }
export function timelineFor(c: Country): TimelineStep[] {
  if (c.prereg)
    return [
      { title: "Apply online", days: "10 min", text: "Complete the short ETIAS form with passport and travel details." },
      { title: "Expert check", days: "Same day", text: "A VisaHOBe specialist checks every field and document." },
      { title: "Authority screening", days: "Minutes – 4 days", text: "Most applications are decided automatically within minutes." },
      { title: "Travel authorisation", days: "Before travel", text: "Authorisation is linked to your passport — complete it before you travel." },
    ];
  return [
    { title: "Submit details", days: "10 min", text: "Complete traveller, passport and travel information." },
    { title: "Expert review", days: "Within 24 h", text: "We check names, dates and documents against official rules." },
    { title: "Authority processing", days: `${c.pMin}-${c.pMax} days`, text: "Your application is filed and processed by the issuing authority." },
    { title: c.type === "Embassy visa" ? "Passport & visa return" : "Visa delivered", days: "On approval", text: c.type === "Embassy visa" ? "Collect or receive your endorsed passport." : "Your approval is emailed as a PDF to print or save on your phone." },
  ];
}

export function faqFor(c: Country): { q: string; a: string }[] {
  return [
    { q: `Can Bangladesh passport holders get a ${c.name} visa through VisaHOBe?`, a: `Yes. VisaHOBe prepares, expert-checks and submits your ${c.type} application for ${c.name}. Final approval is always decided by the issuing authority.` },
    { q: "How long is my visa valid for?", a: `The authorisation is valid for ${c.validity} from issue. Allowed length of stay can be shorter and is shown on your approval document.` },
    { q: "How long does processing take?", a: c.prereg ? "ETIAS is typically decided within minutes, but can take up to 4 days. Complete it well before you travel." : `Typical processing is ${c.pMin}-${c.pMax} days after your application passes our expert check. Peak seasons and public holidays can add time.` },
    { q: "What if my application is refused?", a: "Our experts reduce errors that cause refusals. Government fees are non-refundable once an application is filed; service fees may be refundable if we cannot submit." },
    { q: "Is my payment secure?", a: "Yes. Payments are handled by Stripe. We accept Visa, Mastercard, American Express, Apple Pay and Google Pay." },
  ];
}

export const OFFICIAL_SOURCES: { name: string; site: string; url: string }[] = [
  { name: "Europe (ETIAS)", site: "travel-europe.europa.eu", url: "https://travel-europe.europa.eu/etias_en" },
  { name: "Australia", site: "immi.homeaffairs.gov.au", url: "https://immi.homeaffairs.gov.au" },
  { name: "United Arab Emirates", site: "icp.gov.ae", url: "https://icp.gov.ae" },
  { name: "Thailand", site: "thaievisa.go.th", url: "https://www.thaievisa.go.th" },
  { name: "Sri Lanka", site: "eta.gov.lk", url: "https://www.eta.gov.lk" },
  { name: "Cambodia", site: "evisa.gov.kh", url: "https://www.evisa.gov.kh" },
  { name: "Indonesia", site: "evisa.imigrasi.go.id", url: "https://evisa.imigrasi.go.id" },
  { name: "Malaysia", site: "malaysiavisa.imi.gov.my", url: "https://malaysiavisa.imi.gov.my" },
  { name: "Nepal", site: "immigration.gov.np", url: "https://www.immigration.gov.np" },
  { name: "Pakistan", site: "visa.nadra.gov.pk", url: "https://visa.nadra.gov.pk" },
  { name: "Uzbekistan", site: "e-visa.gov.uz", url: "https://e-visa.gov.uz" },
  { name: "Tanzania", site: "visas.immigration.go.tz", url: "https://visas.immigration.go.tz" },
  { name: "Uganda", site: "visas.immigration.go.ug", url: "https://visas.immigration.go.ug" },
  { name: "Ethiopia", site: "evisa.gov.et", url: "https://www.evisa.gov.et" },
  { name: "Oman", site: "evisa.rop.gov.om", url: "https://evisa.rop.gov.om" },
  { name: "Bahrain", site: "evisa.gov.bh", url: "https://www.evisa.gov.bh" },
  { name: "Kyrgyzstan", site: "evisa.e-gov.kg", url: "https://evisa.e-gov.kg" },
  { name: "Nigeria", site: "portal.immigration.gov.ng", url: "https://portal.immigration.gov.ng" },
];

export const REVIEWS = [
  { id: 1, name: "Rafiqul Islam", place: "Dhaka, BD", rating: 5, date: "2 days ago", title: "Thailand e-Visa in just 4 days", short: "Smooth from start to finish. The expert check caught a mistake in my passport details before I paid.", full: "Smooth from start to finish. The expert check caught a mistake in my passport details before I paid, which probably saved me a refusal. Tracking updates were clear and my Thailand e-Visa arrived by email in 4 days. Will definitely use VisaHOBe again for my next trip." },
  { id: 2, name: "Nusrat Jahan", place: "Chattogram, BD", rating: 5, date: "1 week ago", title: "Clear fees in taka", short: "Loved seeing every fee itemised in BDT. No surprises at checkout and Apple Pay made it effortless.", full: "Loved seeing every fee itemised in BDT. No surprises at checkout and Apple Pay made it effortless. Support on WhatsApp replied within minutes when I had a question about my Sri Lanka ETA. Highly recommended for first-time applicants." },
  { id: 3, name: "Tanvir Ahmed", place: "Sylhet, BD", rating: 5, date: "2 weeks ago", title: "Uzbekistan approved quickly", short: "Applied for Uzbekistan on Monday, visa approved by Wednesday. The document checklist was really helpful.", full: "Applied for Uzbekistan on Monday, visa approved by Wednesday. The document checklist was really helpful and the app saved my draft when I had to go find my bank statement. Great experience overall." },
  { id: 4, name: "Sadia Rahman", place: "Khulna, BD", rating: 4, date: "3 weeks ago", title: "Good service, helpful team", short: "Embassy visa took longer than e-Visas but the team kept me informed at every step.", full: "Embassy visa took longer than e-Visas but the team kept me informed at every step and explained exactly what the embassy needed. Slightly longer wait than I hoped, but the guidance was excellent." },
  { id: 5, name: "Imran Hossain", place: "Rajshahi, BD", rating: 5, date: "1 month ago", title: "Peace of mind", short: "First time applying online and I was nervous. The step-by-step flow made it simple and safe.", full: "First time applying online and I was nervous. The step-by-step flow made it simple and safe. The AI assistant answered my questions on documents instantly, and the confirmation came with a tracking ID I could follow in the app." },
  { id: 6, name: "Farhana Akter", place: "Dhaka, BD", rating: 5, date: "1 month ago", title: "Fast ETA for Qatar", short: "ETA came through the same day. Interface is beautiful and so easy to use on my phone.", full: "ETA came through the same day. The interface is beautiful and so easy to use on my phone. I especially liked being able to save countries and come back to them later." },
];

export const PURPOSES = ["Tourism", "Business", "Work permit", "Study", "Visiting family or friends", "Medical", "Transit"] as const;

export const PURPOSE_INFO: Record<string, { note: string; docs: DocItem[] }> = {
  Tourism: { note: "Leisure travel, sightseeing and family holidays.", docs: [
    { id: "p-hotel", label: "Hotel booking / host address", hint: "First nights of accommodation", required: false },
  ] },
  Business: { note: "Meetings, conferences and short-term business visits.", docs: [
    { id: "p-invite-biz", label: "Company invitation letter", hint: "From the host company, with dates and purpose", required: true },
    { id: "p-employer", label: "Your employer letter", hint: "Confirms your role and approved leave", required: false },
  ] },
  "Work permit": { note: "Employer-sponsored employment in the destination country.", docs: [
    { id: "p-offer", label: "Job offer / employment contract", hint: "Role, salary and contract length", required: true },
    { id: "p-sponsor", label: "Employer sponsorship letter", hint: "On company letterhead with licence number", required: true },
    { id: "p-police", label: "Police clearance certificate", hint: "Issued in the last 6 months", required: true },
    { id: "p-medical", label: "Medical fitness certificate", hint: "From an approved clinic", required: false },
    { id: "p-qual", label: "Degree / trade certificate", hint: "Proof of the qualifications the job needs", required: false },
  ] },
  Study: { note: "Short courses, language schools and full degree programmes.", docs: [
    { id: "p-admission", label: "Admission / enrolment letter", hint: "From the institution, with course dates", required: true },
    { id: "p-funds", label: "Proof of funds", hint: "Bank statement or sponsor letter covering tuition and living costs", required: true },
    { id: "p-transcripts", label: "Academic transcripts", hint: "Most recent qualification", required: false },
  ] },
  "Visiting family or friends": { note: "Staying with relatives or friends who host you.", docs: [
    { id: "p-invite-host", label: "Invitation letter from host", hint: "With relationship and stay dates", required: true },
    { id: "p-host-id", label: "Host residence proof", hint: "Utility bill or tenancy agreement", required: false },
  ] },
  Medical: { note: "Treatment, consultation or medical tourism.", docs: [
    { id: "p-referral", label: "Hospital appointment / referral", hint: "From the treating hospital", required: true },
    { id: "p-funds-med", label: "Proof of funds for treatment", hint: "Estimate plus bank statement", required: false },
  ] },
  Transit: { note: "Passing through the country to a third destination.", docs: [
    { id: "p-onward", label: "Onward ticket", hint: "Confirmed travel out of the country", required: true },
    { id: "p-destvisa", label: "Destination country visa", hint: "If the final destination requires one", required: true },
  ] },
};

export function purposeDocs(p: string): DocItem[] {
  return PURPOSE_INFO[p]?.docs ?? [];
}

export function docsForAll(c: Country, purpose: string): DocItem[] {
  const seen = new Set<string>();
  return [...docsFor(c), ...purposeDocs(purpose)].filter((d) => (seen.has(d.id) ? false : seen.add(d.id)));
}
