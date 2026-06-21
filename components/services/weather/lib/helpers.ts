import { RainInfo } from "../types/types";

// ── Bengali locale helpers ──────────────────────────────────────────────

/** Maps weather condition codes to Bengali display strings */
export function getBanglaCondition(code: number): string {
  if (code >= 200 && code < 300) return "বজ্রঝড়";
  if (code >= 300 && code < 400) return "গুঁড়ি বৃষ্টি";
  if (code >= 500 && code < 600) return "বৃষ্টি";
  if (code >= 600 && code < 700) return "তুষারপাত";
  if (code === 701) return "কুয়াশা";
  if (code >= 700 && code < 800) return "ধোঁয়াশা";
  if (code === 800) return "পরিষ্কার আকাশ";
  if (code === 801) return "সামান্য মেঘলা";
  if (code >= 802) return "মেঘলা";
  return "মেঘলা";
}

/** Converts ASCII digits (and minus sign) to Bengali numerals */
export function toBN(n: number | string): string {
  const map: Record<string, string> = {
    "0": "০",
    "1": "১",
    "2": "২",
    "3": "৩",
    "4": "৪",
    "5": "৫",
    "6": "৬",
    "7": "৭",
    "8": "৮",
    "9": "৯",
  };
  return String(n)
    .replace(/[0-9]/g, (d) => map[d])
    .replace("-", "−");
}

/** Returns today's date formatted in Bengali */
export function getBanglaDate(): string {
  const days = [
    "রবিবার",
    "সোমবার",
    "মঙ্গলবার",
    "বুধবার",
    "বৃহস্পতিবার",
    "শুক্রবার",
    "শনিবার",
  ];
  const months = [
    "জানুয়ারি",
    "ফেব্রুয়ারি",
    "মার্চ",
    "এপ্রিল",
    "মে",
    "জুন",
    "জুলাই",
    "আগস্ট",
    "সেপ্টেম্বর",
    "অক্টোবর",
    "নভেম্বর",
    "ডিসেম্বর",
  ];
  const now = new Date();
  return `${days[now.getDay()]}, ${toBN(now.getDate())} ${months[now.getMonth()]} ${toBN(now.getFullYear())}`;
}

/** Converts wind degree to Bengali cardinal direction abbreviation */
export function getWindDir(deg: number): string {
  const dirs = [
    "উত্তর",
    "উ-পূ",
    "পূর্ব",
    "দ-পূ",
    "দক্ষিণ",
    "দ-প",
    "পশ্চিম",
    "উ-প",
  ];
  return dirs[Math.round(deg / 45) % 8];
}

/** Converts a Unix timestamp to a Bengali HH:MM string */
export function timeFromUnix(unix: number): string {
  const d = new Date(unix * 1000);
  return `${toBN(d.getHours())}:${toBN(String(d.getMinutes()).padStart(2, "0"))}`;
}

/** Returns a Bengali hour label (e.g. "সকাল ৬টা") from a Unix timestamp */
export function getHourLabel(dt: number): string {
  const h = new Date(dt * 1000).getHours();
  if (h === 0) return "রাত ১২টা";
  if (h < 6) return `রাত ${toBN(h)}টা`;
  if (h < 12) return `সকাল ${toBN(h)}টা`;
  if (h === 12) return "দুপুর ১২টা";
  if (h < 18) return `দুপুর ${toBN(h - 12)}টা`;
  return `সন্ধ্যা ${toBN(h - 12)}টা`;
}

/** Returns the abbreviated Bengali day name from a Unix timestamp */
export function getBanglaDay(dt: number): string {
  const days = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
  return days[new Date(dt * 1000).getDay()];
}

// ── Rain advisory logic ─────────────────────────────────────────────────

export function getRainMessage(pop: number, code: number): RainInfo {
  const isRaining = code >= 200 && code < 700;

  if (code >= 200 && code < 300)
    return {
      msg: "এখন বজ্রঝড় হচ্ছে। বাইরে যাবেন না, নিরাপদ আশ্রয়ে থাকুন।",
      level: "danger",
    };
  if (isRaining)
    return { msg: "এখন বৃষ্টি হচ্ছে। বের হলে ছাতা নিন।", level: "warn" };
  if (pop >= 80)
    return {
      msg: "বৃষ্টির প্রবল সম্ভাবনা আছে। ছাতা ছাড়া বাইরে যাবেন না।",
      level: "danger",
    };
  if (pop >= 50)
    return { msg: "বৃষ্টি হতে পারে। ছাতা সাথে রাখুন।", level: "warn" };
  if (pop >= 20) return { msg: "সামান্য বৃষ্টির সম্ভাবনা আছে।", level: "warn" };

  return { msg: "আজ বৃষ্টির সম্ভাবনা নেই। আবহাওয়া পরিষ্কার।", level: "safe" };
}

// ── US AQI calculator (EPA formula) ────────────────────────────────────

export function calcUSAQI(pm25: number): number {
  const bp: [number, number, number, number][] = [
    [0, 12, 0, 50],
    [12.1, 35.4, 51, 100],
    [35.5, 55.4, 101, 150],
    [55.5, 150.4, 151, 200],
    [150.5, 250.4, 201, 300],
    [250.5, 350.4, 301, 400],
    [350.5, 500, 401, 500],
  ];

  for (const [cLow, cHigh, iLow, iHigh] of bp) {
    if (pm25 >= cLow && pm25 <= cHigh) {
      return Math.round(
        ((iHigh - iLow) / (cHigh - cLow)) * (pm25 - cLow) + iLow,
      );
    }
  }
  return 500; // off-scale high
}
