"use client";

/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale, useT } from "@/lib/i18n/client";
import {
  dateLocale,
  localizeDigits,
  type MessageKey,
  type Translator,
} from "@/lib/i18n/translate";

/* ═══════════════════════════════ types ═══════════════════════════════ */

type LiveItem = {
  id: number;
  item_name: string;
  category: string;
  unit: string;
  avg_price: number | null;
  min_price: number | null;
  max_price: number | null;
  price_type: string | null;
  price_date: string | null;
  district: string | null;
};

type ProductSummary = {
  id: string;
  item_name: string;
  category: string;
  unit: string;
  nationalAvg: number;
  nationalMin: number;
  nationalMax: number;
  price_date: string | null;
};

const DEMO_PRODUCTS: ProductSummary[] = [
  {
    id: "demo-1",
    item_name: "মোটা চাল",
    category: "চাল",
    unit: "কেজি",
    nationalAvg: 52,
    nationalMin: 44,
    nationalMax: 68,
    price_date: null,
  },
  {
    id: "demo-2",
    item_name: "আলু",
    category: "সবজি",
    unit: "কেজি",
    nationalAvg: 35,
    nationalMin: 28,
    nationalMax: 50,
    price_date: null,
  },
  {
    id: "demo-3",
    item_name: "পেঁয়াজ",
    category: "মসলা",
    unit: "কেজি",
    nationalAvg: 65,
    nationalMin: 55,
    nationalMax: 85,
    price_date: null,
  },
  {
    id: "demo-4",
    item_name: "ইলিশ মাছ",
    category: "মাছ",
    unit: "কেজি",
    nationalAvg: 950,
    nationalMin: 700,
    nationalMax: 1400,
    price_date: null,
  },
];

/* ═══════════════════ bilingual (bn ↔ en) search helpers ═══════════════ */

const BN_CONSONANTS: Record<string, string> = {
  ক: "k",
  খ: "kh",
  গ: "g",
  ঘ: "gh",
  ঙ: "ng",
  চ: "ch",
  ছ: "ch",
  জ: "j",
  ঝ: "jh",
  ঞ: "n",
  ট: "t",
  ঠ: "th",
  ড: "d",
  ঢ: "dh",
  ণ: "n",
  ত: "t",
  থ: "th",
  দ: "d",
  ধ: "dh",
  ন: "n",
  প: "p",
  ফ: "ph",
  ব: "b",
  ভ: "bh",
  ম: "m",
  য: "j",
  র: "r",
  ল: "l",
  শ: "sh",
  ষ: "sh",
  স: "s",
  হ: "h",
  ড়: "r",
  ঢ়: "rh",
  য়: "y",
  ৎ: "t",
};

const BN_VOWELS: Record<string, string> = {
  অ: "a",
  আ: "a",
  ই: "i",
  ঈ: "i",
  উ: "u",
  ঊ: "u",
  ঋ: "ri",
  এ: "e",
  ঐ: "oi",
  ও: "o",
  ঔ: "ou",
  "া": "a",
  "ি": "i",
  "ী": "i",
  "ু": "u",
  "ূ": "u",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou",
};

function transliterate(text: string): string {
  let out = "";
  for (const ch of text) {
    if (BN_CONSONANTS[ch]) out += BN_CONSONANTS[ch];
    else if (BN_VOWELS[ch]) out += BN_VOWELS[ch];
    else if (ch === "ং") out += "ng";
    else if (ch === "্" || ch === "ঃ" || ch === "ঁ") out += "";
    else if (/[a-zA-Z0-9]/.test(ch)) out += ch.toLowerCase();
    // skip spaces/punctuation/other marks
  }
  return out;
}

const ITEM_ALIASES: Record<string, string[]> = {
  চাল: ["rice", "chal"],
  ধান: ["paddy", "dhan"],
  আলু: ["potato", "alu"],
  পেঁয়াজ: ["onion", "peyaj", "piyaj", "pyaj"],
  রসুন: ["garlic", "rosun"],
  আদা: ["ginger", "ada"],
  মাছ: ["fish", "mach"],
  ইলিশ: ["hilsa", "ilish"],
  রুই: ["rui", "rohu"],
  তেলাপিয়া: ["tilapia"],
  "সিলভার কার্প": ["silver carp"],
  শিং: ["shing", "catfish"],
  মুরগ: ["chicken", "murgi", "murga"],
  মুরগী: ["chicken", "murgi"],
  ডিম: ["egg", "dim"],
  ডাল: ["dal", "lentil"],
  মসুর: ["masur", "lentil"],
  মশুর: ["masur", "lentil"],
  মুগ: ["mug", "moong"],
  ছোলা: ["chola", "chickpea"],
  তেল: ["oil", "tel"],
  সয়াবিন: ["soyabean", "soybean"],
  সরিষা: ["mustard", "sorisha"],
  পাম: ["palm"],
  চিনি: ["sugar", "chini"],
  লবণ: ["salt", "lobon"],
  ময়দা: ["flour", "moyda"],
  আটা: ["flour", "ata"],
  মুড়ি: ["muri", "puffed rice"],
  টমেটো: ["tomato"],
  ঢেঁড়স: ["okra", "dheros", "lady finger"],
  বরবটি: ["borboti", "beans"],
  পটল: ["potol", "pointed gourd"],
  ঝিংগা: ["jhinga", "ridge gourd"],
  শসা: ["cucumber", "shosha"],
  "মিষ্টি কুমড়া": ["pumpkin", "misti kumra"],
  ডাব: ["coconut", "dab"],
  লিচু: ["lichu", "lychee"],
  দারুচিনি: ["cinnamon", "darchini"],
};

/** Builds one lowercase blob (bn + transliteration + aliases) to search against. */
function buildSearchIndex(p: { item_name: string; category: string }): string {
  const parts = [
    p.item_name,
    p.category,
    transliterate(p.item_name),
    transliterate(p.category),
  ];
  for (const key in ITEM_ALIASES) {
    if (p.item_name.includes(key) || p.category.includes(key)) {
      parts.push(...ITEM_ALIASES[key]);
    }
  }
  return parts.join(" ").toLowerCase();
}

/* ═══════════════════════════════ helpers ═════════════════════════════ */

type NumberFormatters = {
  /** whole number, e.g. 1,250 / ১,২৫০ */
  int: (v: number | null | undefined) => string;
  /** one decimal place */
  dec: (v: number) => string;
};

/** Number formatting follows the active language (bn-BD digits / en-GB digits). */
function makeFormatters(locale: string): NumberFormatters {
  const intFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const decFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return {
    int: (v) => (v == null || Number.isNaN(v) ? "—" : intFmt.format(v)),
    dec: (v) => decFmt.format(v),
  };
}

function effectiveAvg(item: LiveItem): number | null {
  if (item.avg_price !== null) return item.avg_price;
  if (item.min_price !== null && item.max_price !== null)
    return (item.min_price + item.max_price) / 2;
  return item.min_price ?? item.max_price ?? null;
}

function buildLiveSummaries(liveItems: LiveItem[]): ProductSummary[] {
  type Group = {
    item_name: string;
    category: string;
    unit: string;
    avgs: number[];
    mins: number[];
    maxs: number[];
    latestDate: string | null;
  };

  const groups = new Map<string, Group>();

  for (const item of liveItems) {
    const avg = effectiveAvg(item);
    if (avg === null) continue;

    const key = `${item.item_name}__${item.unit}`;

    if (!groups.has(key)) {
      groups.set(key, {
        item_name: item.item_name,
        category: item.category,
        unit: item.unit,
        avgs: [],
        mins: [],
        maxs: [],
        latestDate: item.price_date ?? null,
      });
    }

    const g = groups.get(key)!;
    g.avgs.push(avg);
    g.mins.push(item.min_price ?? avg);
    g.maxs.push(item.max_price ?? avg);

    // keep the most recent price_date among the group's rows
    if (item.price_date) {
      if (!g.latestDate || item.price_date > g.latestDate) {
        g.latestDate = item.price_date;
      }
    }
  }

  const summaries: ProductSummary[] = Array.from(groups.entries()).map(
    ([key, g]) => {
      const nationalAvg = g.avgs.reduce((sum, v) => sum + v, 0) / g.avgs.length;
      const nationalMin = Math.min(...g.mins);
      const nationalMax = Math.max(...g.maxs);

      return {
        id: key,
        item_name: g.item_name,
        category: g.category,
        unit: g.unit,
        nationalAvg,
        nationalMin,
        nationalMax,
        price_date: g.latestDate,
      };
    },
  );

  return summaries.sort((a, b) => a.item_name.localeCompare(b.item_name, "bn"));
}

/* ═══════════════════════════════ price band ════════════════════════ */

type PriceBand = "low" | "normal" | "warning" | "high";

function priceBandOf(min: number, avg: number, max: number): PriceBand {
  const spread = ((max - min) / avg) * 100;
  if (avg < 50) return "low";
  if (spread >= 40) return "warning";
  if (avg >= 500) return "high";
  return "normal";
}

const BAND_META: Record<
  PriceBand,
  {
    labelKey: MessageKey;
    bg: string;
    text: string;
    ring: string;
    bar: string;
  }
> = {
  low: {
    labelKey: "bazar.band.low",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
    bar: "bg-emerald-500",
  },
  normal: {
    labelKey: "bazar.band.normal",
    bg: "bg-gray-50",
    text: "text-gray-600",
    ring: "ring-gray-200",
    bar: "bg-gray-400",
  },
  warning: {
    labelKey: "bazar.band.warning",
    bg: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-amber-200",
    bar: "bg-amber-500",
  },
  high: {
    labelKey: "bazar.band.high",
    bg: "bg-red-50",
    text: "text-red-700",
    ring: "ring-red-200",
    bar: "bg-red-500",
  },
};

/* ═══════════════════════════════ icons ══════════════════════════════ */

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M7.5 5L12.5 10L7.5 15"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M17 17L13.5 13.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M12.5 5L7.5 10L12.5 15"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrendUpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <polyline
        points="23 6 13.5 15.5 8.5 10.5 1 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="17 6 23 6 23 12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="7"
        y1="7"
        x2="7.01"
        y2="7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ═══════════════════════════════ sub-components ═════════════════════ */

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "green" | "red" | "amber" | "default";
}) {
  const accentClass =
    accent === "green"
      ? "text-emerald-600"
      : accent === "red"
        ? "text-red-600"
        : accent === "amber"
          ? "text-amber-600"
          : "text-gray-900";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`mt-1 text-xl font-bold tracking-tight ${accentClass}`}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

function ProductCard({
  product,
  t,
  fmt,
}: {
  product: ProductSummary;
  t: Translator;
  fmt: NumberFormatters;
}) {
  const band = priceBandOf(
    product.nationalMin,
    product.nationalAvg,
    product.nationalMax,
  );
  const meta = BAND_META[band];
  const spreadPct =
    ((product.nationalMax - product.nationalMin) / product.nationalAvg) * 100;
  const barWidth = Math.min(
    (product.nationalAvg / product.nationalMax) * 100,
    100,
  );

  return (
    <div
      className={`rounded-2xl border p-4 ring-1 ${meta.bg} ${meta.ring} border-transparent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {product.item_name}
          </p>
          <p className="text-xs text-gray-400">{product.category}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${meta.bg} ${meta.text} ${meta.ring}`}
        >
          {t(meta.labelKey)}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-1">
        <p className="text-2xl font-bold tracking-tight text-gray-900">
          ৳{fmt.int(product.nationalAvg)}
          <span className="ml-1 text-xs font-normal text-gray-500">
            /{product.unit}
          </span>
        </p>
        <p className="text-xs text-gray-400">
          {t("bazar.spread", { pct: fmt.dec(spreadPct) })}
        </p>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70">
        <div
          className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <p className="mt-2 text-[11px] text-gray-400">
        {t("bazar.range", {
          min: fmt.int(product.nationalMin),
          max: fmt.int(product.nationalMax),
        })}
      </p>
    </div>
  );
}

function EmptyState({ t }: { t: Translator }) {
  return (
    <div className="flex h-full flex-col items-center justify-center py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-3xl ring-1 ring-green-200">
        🛒
      </span>
      <p className="mt-4 text-sm font-medium text-gray-700">
        {t("bazar.emptyTitle")}
      </p>
      <p className="mt-1 text-sm text-gray-400">{t("bazar.emptySub")}</p>
    </div>
  );
}

/* ═══════════════════════════════ main component ══════════════════════ */

type SortMode = "price-asc" | "price-desc" | "name" | "spread";
/** Sentinel for the "all categories" chip (category names themselves are DB data). */
const ALL = "__all__";
type CategoryFilter = typeof ALL | string;

export default function DistrictPriceMap({
  liveItems,
}: {
  liveItems: LiveItem[];
}) {
  const t = useT();
  const locale = useLocale();
  const fmt = useMemo(() => makeFormatters(dateLocale(locale)), [locale]);
  const isDemo = liveItems.length === 0;

  const products: ProductSummary[] = useMemo(
    () => (isDemo ? DEMO_PRODUCTS : buildLiveSummaries(liveItems)),
    [liveItems, isDemo],
  );

  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.category))].sort((a, b) =>
      a.localeCompare(b, "bn"),
    );
    return [ALL, ...cats];
  }, [products]);

  const [searchQuery, setSearchQuery] = useState("");

  const searchIndexById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      map.set(p.id, buildSearchIndex(p));
    }
    return map;
  }, [products]);
  const [sortMode, setSortMode] = useState<SortMode>("name");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(ALL);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products;

    if (activeCategory !== ALL) {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (q) {
      list = list.filter((p) => (searchIndexById.get(p.id) ?? "").includes(q));
    }

    return [...list].sort((a, b) => {
      if (sortMode === "price-asc") return a.nationalAvg - b.nationalAvg;
      if (sortMode === "price-desc") return b.nationalAvg - a.nationalAvg;
      if (sortMode === "spread")
        return (
          (b.nationalMax - b.nationalMin) / b.nationalAvg -
          (a.nationalMax - a.nationalMin) / a.nationalAvg
        );
      return a.item_name.localeCompare(b.item_name, "bn");
    });
  }, [products, searchQuery, sortMode, activeCategory, searchIndexById]);

  // summary stats
  const totalProducts = products.length;
  const highSpread = products.filter(
    (p) => ((p.nationalMax - p.nationalMin) / p.nationalAvg) * 100 >= 40,
  ).length;
  const avgOfAvgs =
    products.length > 0
      ? products.reduce((s, p) => s + p.nationalAvg, 0) / products.length
      : 0;

  return (
    <main className="flex min-h-screen flex-col bg-gray-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ── summary stats ── */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard
            label={t("bazar.totalProducts")}
            value={t("common.countUnit", { n: fmt.int(totalProducts) })}
            sub={t("bazar.listed")}
          />
          <StatCard
            label={t("bazar.avgPrice")}
            value={`৳${fmt.int(avgOfAvgs)}`}
            sub={t("bazar.avgPriceSub")}
          />
          <StatCard
            label={t("bazar.spreadStat")}
            value={t("common.countUnit", { n: fmt.int(highSpread) })}
            sub={t("bazar.spreadSub", { pct: localizeDigits("40%", locale) })}
            accent={highSpread > 0 ? "amber" : "default"}
          />
        </div>

        {/* ── filters row ── */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* search */}
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">{t("bazar.searchLabel")}</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("bazar.searchPh")}
              className="w-full rounded-full border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500/30"
            />
          </label>

          {/* sort */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-select"
              className="shrink-0 text-xs text-gray-500"
            >
              {t("bazar.sortLabel")}
            </label>
            <select
              id="sort-select"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 transition focus:border-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
            >
              <option value="name">{t("bazar.sort.name")}</option>
              <option value="price-asc">{t("bazar.sort.priceAsc")}</option>
              <option value="price-desc">{t("bazar.sort.priceDesc")}</option>
              <option value="spread">{t("bazar.sort.spread")}</option>
            </select>
          </div>
        </div>

        {/* ── category tabs ── */}
        <div className="mb-5 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
                activeCategory === cat
                  ? "bg-green-600 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cat !== ALL && <TagIcon className="h-3 w-3" />}
              {cat === ALL ? t("bazar.all") : cat}
            </button>
          ))}
        </div>

        {/* ── result count ── */}
        <div className="mb-3 flex items-center gap-2">
          <TrendUpIcon className="h-4 w-4 text-gray-400" />
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-gray-700">
              {t("common.countUnit", { n: fmt.int(filteredProducts.length) })}
            </span>{" "}
            {t("bazar.showing")}
          </p>
        </div>

        {/* ── product grid ── */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <EmptyState t={t} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} t={t} fmt={fmt} />
            ))}
          </div>
        )}

        {/* ── legend ── */}
        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <p className="text-xs font-medium text-gray-500">
            {t("bazar.legend")}
          </p>
          {(["low", "normal", "warning", "high"] as PriceBand[]).map((band) => {
            const m = BAND_META[band];
            return (
              <div key={band} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${m.bar}`} />
                <span className="text-xs text-gray-600">{t(m.labelKey)}</span>
              </div>
            );
          })}
        </div>

        {/* ── demo notice ── */}
        {isDemo && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p className="font-semibold">{t("bazar.demoTitle")}</p>
            <p className="mt-1 text-amber-700">
              {t("bazar.demoA")}{" "}
              <code className="rounded bg-amber-100 px-1 font-mono text-xs">
                bazar_dor
              </code>{" "}
              {t("bazar.demoB")}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
