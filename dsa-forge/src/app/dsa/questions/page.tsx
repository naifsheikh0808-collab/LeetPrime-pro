"use client";

import { useState, useEffect, useMemo, useDeferredValue, useTransition, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  Code2,
  Clock,
  Zap,
  CalendarDays,
  CalendarRange,
  Loader2,
  X,
  ChevronDown,
  ArrowUp,
} from "lucide-react";
import { getAllPatterns, isSolvedStatus, TOP_PROBLEMS } from "@/lib/db";
import { formatPriorityScore } from "@/lib/priority";
import {
  getExtraDatasetPatterns,
  getPatternByNameOrSlug,
  matchesPatternValue,
} from "@/lib/pattern-map";
import { QuestionsBankSkeleton } from "@/components/dsa/QuestionsBankSkeleton";
import { DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useProgressStore } from "@/hooks/use-progress";
import type { Difficulty, ProgressStatus, Timeframe } from "@/lib/types";

/* ─── Types & Constants ──────────────────────────────────────── */
type TimeframeId = "30d" | "3m" | "6m" | "8-12m" | "ALL";
type SortOption = "priority" | "difficulty" | "title" | "recency" | "pedagogical";
const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];
const INITIAL_VISIBLE_ROWS = 50;
const RECENCY_ORDER: Record<string, number> = { "30d": 1, "3m": 2, "6m": 3, "6m+": 4, all: 5 };
const DIFFICULTY_ORDER: Record<Difficulty, number> = { Easy: 1, Medium: 2, Hard: 3 };

/* ─── Timeframe config ───────────────────────────────────────── */
const TIMEFRAME_CARDS: Array<{
  id: TimeframeId;
  label: string;
  sublabel: string;
  desc: string;
  icon: React.ElementType;
  activeGradient: string;
  activeBorder: string;
  activeRing: string;
  iconActive: string;
}> = [
  {
    id: "30d",
    label: "Last 30 Days",
    sublabel: "🔥 Urgent",
    desc: "Freshly asked in recent rounds — highest interview signal",
    icon: Zap,
    activeGradient: "from-rose-950/60 to-[#101322]",
    activeBorder: "border-rose-500/60",
    activeRing: "ring-rose-500/40",
    iconActive: "text-rose-300",
  },
  {
    id: "3m",
    label: "Last 3 Months",
    sublabel: "⚡ Hot",
    desc: "Active pool from this quarter's hiring cycle",
    icon: Clock,
    activeGradient: "from-amber-950/50 to-[#101322]",
    activeBorder: "border-amber-500/60",
    activeRing: "ring-amber-500/40",
    iconActive: "text-amber-300",
  },
  {
    id: "6m",
    label: "Last 6 Months",
    sublabel: "📅 Recent",
    desc: "Medium-term question pool across top companies",
    icon: CalendarDays,
    activeGradient: "from-indigo-950/50 to-[#101322]",
    activeBorder: "border-indigo-500/60",
    activeRing: "ring-indigo-500/40",
    iconActive: "text-indigo-300",
  },
  {
    id: "8-12m",
    label: "Last Year",
    sublabel: "🗓️ Classic",
    desc: "Evergreen problems — still regularly appearing",
    icon: CalendarRange,
    activeGradient: "from-violet-950/50 to-[#101322]",
    activeBorder: "border-violet-500/60",
    activeRing: "ring-violet-500/40",
    iconActive: "text-violet-300",
  },
  {
    id: "ALL",
    label: "All Time",
    sublabel: "📚 Full Bank",
    desc: "Complete question bank across all recency windows",
    icon: Code2,
    activeGradient: "from-slate-800/60 to-[#101322]",
    activeBorder: "border-slate-500/60",
    activeRing: "ring-slate-500/40",
    iconActive: "text-slate-300",
  },
];

/* ─── Timeframe filter helper & module-scope static indexes ─── */
function matchesTimeframe(p: (typeof TOP_PROBLEMS)[0], tf: TimeframeId) {
  if (tf === "ALL") return true;
  if (tf === "30d") return p.timeframes.includes("30d");
  if (tf === "3m") return p.timeframes.includes("3m");
  if (tf === "6m") return p.timeframes.includes("6m");
  if (tf === "8-12m")
    return (
      p.timeframes.includes("6m+" as Timeframe) ||
      p.timeframes.includes("all" as Timeframe)
    );
  return true;
}

const ALL_PATTERNS = getAllPatterns();
const EXTRA_PATTERNS = getExtraDatasetPatterns();

const TIMEFRAME_COUNTS: Record<TimeframeId, number> = {
  "30d": 0,
  "3m": 0,
  "6m": 0,
  "8-12m": 0,
  ALL: TOP_PROBLEMS.length,
};

const SEARCH_INDEX = new Map<
  string,
  { titleLower: string; extLower: string; idLower: string; bestRecency: number }
>();

for (const p of TOP_PROBLEMS) {
  if (p.timeframes.includes("30d")) TIMEFRAME_COUNTS["30d"]++;
  if (p.timeframes.includes("3m")) TIMEFRAME_COUNTS["3m"]++;
  if (p.timeframes.includes("6m")) TIMEFRAME_COUNTS["6m"]++;
  if (p.timeframes.includes("6m+" as Timeframe) || p.timeframes.includes("all" as Timeframe)) {
    TIMEFRAME_COUNTS["8-12m"]++;
  }

  let best = 99;
  for (const tf of p.timeframes) {
    const r = RECENCY_ORDER[tf] ?? 99;
    if (r < best) best = r;
  }

  SEARCH_INDEX.set(p.id, {
    titleLower: p.title.toLowerCase(),
    extLower: String(p.externalId || "").toLowerCase(),
    idLower: String(p.id || "").toLowerCase(),
    bestRecency: best,
  });
}

const GLOBAL_PEDAGOGICAL_RANK = new Map<string, number>();
for (const pat of ALL_PATTERNS) {
  for (const q of pat.questions) {
    const rank = pat.orderIndex * 1000 + q.orderIndex;
    if (!GLOBAL_PEDAGOGICAL_RANK.has(String(q.externalId))) {
      GLOBAL_PEDAGOGICAL_RANK.set(String(q.externalId), rank);
      GLOBAL_PEDAGOGICAL_RANK.set(q.slug, rank);
    }
  }
}

/* ─── Recency badge ──────────────────────────────────────────── */
function RecencyBadge({ timeframes }: { timeframes: string[] }) {
  const urgency = timeframes.includes("30d")
    ? { label: "30d", cls: "bg-rose-500/20 text-rose-300 border-rose-500/40" }
    : timeframes.includes("3m")
    ? { label: "3m", cls: "bg-amber-500/20 text-amber-300 border-amber-500/40" }
    : timeframes.includes("6m")
    ? { label: "6m", cls: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40" }
    : timeframes.includes("6m+") || timeframes.includes("all")
    ? { label: "1yr+", cls: "bg-violet-500/20 text-violet-300 border-violet-500/40" }
    : null;

  if (!urgency) return <span className="text-slate-600 text-[11px]">—</span>;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${urgency.cls}`}
    >
      <Clock className="w-2.5 h-2.5" />
      {urgency.label}
    </span>
  );
}

/* ─── Page ───────────────────────────────────────────────────── */
function QuestionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patternParam = searchParams.get("pattern");
  const statusParam = searchParams.get("status");

  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeId>("ALL");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty[]>([]);
  const [selectedPattern, setSelectedPattern] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | ProgressStatus>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>(
    patternParam ? "pedagogical" : "priority"
  );
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_ROWS);
  const [isPending, startTransition] = useTransition();

  const patterns = ALL_PATTERNS;
  const extraPatterns = EXTRA_PATTERNS;
  const { progress } = useProgressStore();

  // Initialize and synchronize selected pattern / status from URL search params if present
  useEffect(() => {
    if (patternParam) {
      const decoded = decodeURIComponent(patternParam).trim();
      const matched = patterns.find(
        (p) =>
          p.name.toLowerCase() === decoded.toLowerCase() ||
          p.slug.toLowerCase() === decoded.toLowerCase()
      );
      if (matched) {
        setSelectedPattern(matched.name);
      } else {
        setSelectedPattern(decoded);
      }
      setSortBy("pedagogical");
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    }
  }, [patternParam, patterns]);

  useEffect(() => {
    if (
      statusParam === "solved" ||
      statusParam === "attempted" ||
      statusParam === "revise" ||
      statusParam === "todo"
    ) {
      setSelectedStatus(statusParam);
    } else {
      setSelectedStatus("ALL");
    }
    setVisibleCount(INITIAL_VISIBLE_ROWS);
  }, [statusParam]);

  // Cache matching problem IDs for selected pattern so keystrokes do O(1) Set lookups
  const patternMatchIds = useMemo(() => {
    if (!selectedPattern) return null;
    const ids = new Set<string>();
    for (const p of TOP_PROBLEMS) {
      if (matchesPatternValue(p, selectedPattern)) ids.add(p.id);
    }
    return ids;
  }, [selectedPattern]);

  const activePatternRankMap = useMemo(() => {
    if (!selectedPattern) return GLOBAL_PEDAGOGICAL_RANK;
    const activePattern = getPatternByNameOrSlug(selectedPattern);
    if (!activePattern) return GLOBAL_PEDAGOGICAL_RANK;
    const map = new Map<string, number>();
    for (const q of activePattern.questions) {
      map.set(String(q.externalId), q.orderIndex);
      map.set(q.slug, q.orderIndex);
    }
    return map;
  }, [selectedPattern]);

  // Single-pass filter + status tally + combined sort using deferredSearch
  const { problems, statusCounts } = useMemo(() => {
    const rawQuery = deferredSearch.trim().toLowerCase();
    const cleanIdQuery = rawQuery.replace(/^#/, "").trim();
    const hasSearch = rawQuery.length > 0;
    const diffSet = selectedDifficulty.length > 0 ? new Set(selectedDifficulty) : null;

    const filtered: Array<(typeof TOP_PROBLEMS)[0]> = [];
    let solved = 0;
    let attempted = 0;
    let revise = 0;

    for (const p of TOP_PROBLEMS) {
      if (!matchesTimeframe(p, selectedTimeframe)) continue;
      if (diffSet && !diffSet.has(p.difficulty)) continue;
      if (patternMatchIds && !patternMatchIds.has(p.id)) continue;

      const idx = SEARCH_INDEX.get(p.id);
      if (hasSearch && idx) {
        const matchesTitle = idx.titleLower.includes(rawQuery);
        const matchesId =
          !cleanIdQuery ||
          idx.extLower.includes(cleanIdQuery) ||
          idx.idLower.includes(cleanIdQuery);
        if (!matchesTitle && !matchesId) continue;
      }

      const currentStatus = progress[p.id]?.status ?? "todo";
      const solvedFlag = isSolvedStatus(currentStatus);
      if (
        selectedStatus !== "ALL" &&
        (selectedStatus === "solved" ? !solvedFlag : currentStatus !== selectedStatus)
      ) {
        continue;
      }

      filtered.push(p);
      if (solvedFlag) solved++;
      else if (currentStatus === "attempted") attempted++;
      else if (currentStatus === "revise") revise++;
    }

    const rankOfPedagogical = (p: (typeof TOP_PROBLEMS)[0]) =>
      activePatternRankMap.get(String(p.externalId)) ??
      activePatternRankMap.get(p.slug) ??
      Number.MAX_SAFE_INTEGER;

    const searchRankOf = (p: (typeof TOP_PROBLEMS)[0]) => {
      if (!cleanIdQuery) return 1;
      const idx = SEARCH_INDEX.get(p.id);
      if (!idx) return 1;
      return idx.extLower === cleanIdQuery || idx.idLower === cleanIdQuery ? 0 : 1;
    };

    filtered.sort((a, b) => {
      if (hasSearch) {
        const sDiff = searchRankOf(a) - searchRankOf(b);
        if (sDiff !== 0) return sDiff;
      }

      if (sortBy === "pedagogical") {
        const ra = rankOfPedagogical(a);
        const rb = rankOfPedagogical(b);
        if (ra !== rb) return ra - rb;
        const da = DIFFICULTY_ORDER[a.difficulty] ?? 99;
        const db = DIFFICULTY_ORDER[b.difficulty] ?? 99;
        if (da !== db) return da - db;
        return b.priorityScore - a.priorityScore;
      }
      if (sortBy === "priority") {
        return b.priorityScore - a.priorityScore;
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "difficulty") {
        return (DIFFICULTY_ORDER[a.difficulty] ?? 99) - (DIFFICULTY_ORDER[b.difficulty] ?? 99);
      }
      // recency
      const ra = SEARCH_INDEX.get(a.id)?.bestRecency ?? 99;
      const rb = SEARCH_INDEX.get(b.id)?.bestRecency ?? 99;
      return ra - rb;
    });

    return {
      problems: filtered,
      statusCounts: { solved, attempted, revise },
    };
  }, [
    deferredSearch,
    selectedTimeframe,
    selectedDifficulty,
    patternMatchIds,
    selectedStatus,
    sortBy,
    progress,
    activePatternRankMap,
  ]);

  const isFiltering = isPending || search !== deferredSearch;
  const visibleProblems = problems.slice(0, visibleCount);
  const remainingCount = Math.max(0, problems.length - visibleProblems.length);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setVisibleCount(INITIAL_VISIBLE_ROWS);
  };

  const handleTimeframeSelect = (tfId: TimeframeId) => {
    startTransition(() => {
      setSelectedTimeframe(tfId);
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    });
  };

  const toggleDifficulty = (d: Difficulty) => {
    startTransition(() => {
      setSelectedDifficulty((prev) =>
        prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
      );
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    });
  };

  const handleStatusChange = (val: "ALL" | ProgressStatus) => {
    startTransition(() => {
      setSelectedStatus(val);
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    });
  };

  const handlePatternChange = (val: string) => {
    startTransition(() => {
      setSelectedPattern(val);
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    });
  };

  const handleSortChange = (val: SortOption) => {
    startTransition(() => {
      setSortBy(val);
      setVisibleCount(INITIAL_VISIBLE_ROWS);
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
          <Code2 className="w-4 h-4" /> LeetPrime Question Bank · Recency Engine
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Question Explorer
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          The complete LeetCode Pro library filtered by{" "}
          <span className="text-violet-300 font-semibold">interview recency</span>,
          difficulty, and pattern — all in one place.
        </p>
      </div>

      {/* ── Timeframe Cards ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {TIMEFRAME_CARDS.map((tf) => {
          const isActive = selectedTimeframe === tf.id;
          const count = TIMEFRAME_COUNTS[tf.id];
          const Icon = tf.icon;
          return (
            <button
              key={tf.id}
              id={`tf-card-${tf.id}`}
              onClick={() => handleTimeframeSelect(tf.id)}
              className={`relative text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col gap-2 overflow-hidden cursor-pointer ${
                isActive
                  ? `bg-gradient-to-br ${tf.activeGradient} ${tf.activeBorder} ring-1 ${tf.activeRing} shadow-[0_8px_28px_-6px_rgba(124,58,237,0.28)]`
                  : "bg-[#10131f]/70 border-white/10 hover:border-white/25 hover:bg-[#141828]"
              }`}
            >
              {/* glow strip */}
              {isActive && (
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-violet-400 to-transparent opacity-70" />
              )}

              <div className="flex items-center justify-between">
                <Icon
                  className={`w-4 h-4 ${isActive ? tf.iconActive : "text-slate-500"}`}
                />
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold border ${
                    isActive
                      ? "bg-white/10 text-white border-white/20"
                      : "bg-slate-800 text-slate-300 border-slate-700/60"
                  }`}
                >
                  {count}
                </span>
              </div>

              <div>
                <div
                  className={`text-sm font-bold leading-snug ${
                    isActive ? "text-white" : "text-slate-200"
                  }`}
                >
                  {tf.label}
                </div>
                <div
                  className={`text-[11px] font-semibold mt-0.5 ${
                    isActive ? tf.iconActive : "text-slate-500"
                  }`}
                >
                  {tf.sublabel}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                {tf.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* ── Filter Toolbar ─────────────────────────────────────── */}
      <div className="p-4 rounded-2xl bg-[#10131f]/70 border border-white/10 backdrop-blur-md flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          {isFiltering ? (
            <Loader2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-violet-400 animate-spin" />
          ) : (
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          )}
          <input
            id="questions-search"
            type="text"
            placeholder="Search by title or #ID (e.g. 146, GFG-1)..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full bg-[#0c0e17] border border-white/10 rounded-xl pl-10 pr-8 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
          {search.length > 0 && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Difficulty Toggles */}
          <div className="flex items-center gap-1 bg-[#0c0e17] p-1 rounded-xl border border-white/10">
            {DIFFICULTIES.map((d) => {
              const active = selectedDifficulty.includes(d);
              return (
                <button
                  key={d}
                  id={`diff-toggle-${d.toLowerCase()}`}
                  onClick={() => toggleDifficulty(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? d === "Easy"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : d === "Medium"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          {/* Status Filter Dropdown */}
          <select
            id="status-select"
            value={selectedStatus}
            onChange={(e) => handleStatusChange(e.target.value as "ALL" | ProgressStatus)}
            aria-label="Filter by status"
            className="bg-[#0c0e17] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500/50 flex-1 sm:flex-initial min-w-[120px]"
          >
            <option value="ALL">All Status</option>
            <option value="attempted">Attempted</option>
            <option value="revise">Need Revision</option>
            <option value="solved">Solved</option>
            <option value="todo">To Do</option>
          </select>

          {/* Pattern Dropdown */}
          <select
            id="pattern-select"
            value={selectedPattern}
            onChange={(e) => handlePatternChange(e.target.value)}
            className="bg-[#0c0e17] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500/50 flex-1 sm:flex-initial min-w-[130px]"
          >
            <option value="">All Patterns</option>
            <optgroup label="Tier 1: Core Foundations (15)">
              {patterns
                .filter((p) => p.tier === "core")
                .map((p) => (
                  <option key={p.id} value={p.name}>
                    #{String(p.orderIndex).padStart(2, "0")} {p.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Tier 2: Advanced Frameworks (9)">
              {patterns
                .filter((p) => p.tier === "advanced")
                .map((p) => (
                  <option key={p.id} value={p.name}>
                    #{String(p.orderIndex).padStart(2, "0")} {p.name}
                  </option>
                ))}
            </optgroup>
            {extraPatterns.length > 0 && (
              <optgroup label="Specialized Categories">
                {extraPatterns.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          {/* Sort Control */}
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as SortOption)}
            className="bg-[#0c0e17] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500/50"
          >
            <option value="priority">Sort: Priority Score</option>
            <option value="pedagogical">Sort: Pedagogical Order</option>
            <option value="recency">Sort: Recency</option>
            <option value="difficulty">Sort: Difficulty</option>
            <option value="title">Sort: Title</option>
          </select>
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────────── */}
      <div className="rounded-2xl bg-[#10131f]/70 border border-white/10 backdrop-blur-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-2 flex-wrap">
            <span>
              Showing{" "}
              <strong className="text-white font-bold">{visibleProblems.length}</strong>
              {problems.length > visibleProblems.length && (
                <>
                  {" "}of{" "}
                  <strong className="text-violet-400 font-bold">{problems.length}</strong>
                </>
              )}{" "}
              questions
              {selectedTimeframe !== "ALL" && (
                <span className="ml-1 text-slate-500">
                  · filtered by{" "}
                  <span className="text-violet-300 font-semibold">
                    {TIMEFRAME_CARDS.find((t) => t.id === selectedTimeframe)?.label}
                  </span>
                </span>
              )}
            </span>
            {isFiltering && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300 bg-violet-500/10 border border-violet-500/25 px-2 py-0.5 rounded-full">
                <Loader2 className="w-3 h-3 animate-spin" /> Updating
              </span>
            )}
          </span>
          <span className="hidden sm:block text-[11px] text-slate-500">
            {statusCounts.solved} solved
            {" · "}
            {statusCounts.attempted} attempted
            {" · "}
            {statusCounts.revise} revise
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0c0e17]/80 text-slate-400 uppercase tracking-wider border-b border-white/10 font-bold">
              <tr>
                <th className="py-3.5 px-5 w-10">Status</th>
                <th className="py-3.5 px-5">Problem Title</th>
                <th className="py-3.5 px-5">Difficulty</th>
                <th className="py-3.5 px-5">Recency</th>
                <th className="py-3.5 px-5">Pattern</th>
                <th className="py-3.5 px-5">Companies</th>
                <th className="py-3.5 px-5 text-right font-mono">Priority</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-white/5 transition-opacity duration-150 ${
                isFiltering ? "opacity-60" : "opacity-100"
              }`}
            >
              {visibleProblems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-500 text-sm">
                    No questions match your current filters.
                  </td>
                </tr>
              ) : (
                visibleProblems.map((prob) => {
                  const userProg = progress[prob.id]?.status || "todo";
                  const topCompanies = prob.companies.slice(0, 3);
                  const remaining = prob.companies.length - topCompanies.length;

                  return (
                    <tr
                      key={prob.id}
                      className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                      onClick={(e: React.MouseEvent) => {
                        if ((e.target as HTMLElement).closest("a, button")) return;
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                          window.open(`/dsa/questions/${prob.slug}`, "_blank", "noopener,noreferrer");
                          return;
                        }
                        router.push(`/dsa/questions/${prob.slug}`);
                      }}
                    >
                      {/* Status dot */}
                      <td className="py-4 px-5">
                        <span
                          className={`inline-block w-2.5 h-2.5 rounded-full ${
                            userProg === "solved"
                              ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                              : userProg === "attempted"
                              ? "bg-amber-400"
                              : userProg === "revise"
                              ? "bg-indigo-400"
                              : "bg-slate-700"
                          }`}
                          title={`Status: ${userProg}`}
                        />
                      </td>

                      {/* Title */}
                      <td className="py-4 px-5 font-semibold text-white group-hover:text-violet-300 transition-colors">
                        <Link
                          href={`/dsa/questions/${prob.slug}`}
                          className="text-violet-300 hover:underline hover:text-violet-200 transition-colors inline-flex items-baseline gap-1.5"
                        >
                          <span className="text-[11px] font-mono text-slate-500 font-normal shrink-0">
                            #{prob.externalId}
                          </span>
                          <span>{prob.title}</span>
                        </Link>
                      </td>

                      {/* Difficulty */}
                      <td className="py-4 px-5">
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </td>

                      {/* Recency badge */}
                      <td className="py-4 px-5">
                        <RecencyBadge timeframes={prob.timeframes} />
                      </td>

                      {/* Pattern */}
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap items-center gap-1.5 max-w-xs">
                          <span className="text-violet-300 bg-violet-500/10 px-2.5 py-0.5 rounded-md border border-violet-500/20 text-[11px] font-semibold whitespace-nowrap">
                            {prob.primaryPattern || "General DSA"}
                          </span>
                          {prob.secondaryPatterns?.slice(0, 2).map((sec) => (
                            <span
                              key={sec}
                              className="text-slate-400 bg-white/[0.04] px-1.5 py-0.5 rounded text-[10px] font-medium border border-white/5 whitespace-nowrap"
                            >
                              + {sec}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Companies */}
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {topCompanies.map((c) => (
                            <span
                              key={c}
                              className="px-2.5 py-0.5 rounded-md bg-white/[0.04] text-slate-300 text-[11px] font-medium border border-white/5"
                            >
                              {c}
                            </span>
                          ))}
                          {remaining > 0 && (
                            <span
                              className="px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-300 text-[11px] font-bold border border-violet-500/30"
                              title={`${remaining} more companies`}
                            >
                              +{remaining}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Priority */}
                      <td className="py-4 px-5 text-right font-mono font-bold text-violet-400">
                        {formatPriorityScore(prob.priorityScore)}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {prob.canonicalUrl && (
                            <a
                              href={prob.canonicalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/30 hover:bg-violet-500/20 hover:border-violet-500/50 transition-colors"
                              title="Open on LeetCode"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Progressive Load More Footer */}
        {problems.length > INITIAL_VISIBLE_ROWS && (
          <div className="px-5 py-4 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Showing{" "}
              <strong className="text-white">{visibleProblems.length}</strong> of{" "}
              <strong className="text-violet-300">{problems.length}</strong> matching questions
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {remainingCount > 0 && (
                <Button
                  type="button"
                  id="load-more-50"
                  variant="glass"
                  size="sm"
                  onClick={() => setVisibleCount((prev) => prev + 50)}
                  className="border-violet-500/30 hover:border-violet-500/60"
                >
                  Load {Math.min(50, remainingCount)} More ({remainingCount} remaining)
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              )}
              {remainingCount > 50 && (
                <Button
                  type="button"
                  id="load-more-200"
                  variant="ghost"
                  size="sm"
                  onClick={() => setVisibleCount((prev) => prev + 200)}
                  className="text-violet-300 hover:text-white border border-white/10"
                >
                  +{Math.min(200, remainingCount)} More
                </Button>
              )}
              {visibleProblems.length > INITIAL_VISIBLE_ROWS && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="text-slate-400 hover:text-white"
                >
                  <ArrowUp className="w-3.5 h-3.5" /> Top
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function QuestionsPage() {
  return (
    <Suspense fallback={<QuestionsBankSkeleton />}>
      <QuestionsPageContent />
    </Suspense>
  );
}
