export function QuestionsBankSkeleton() {
  return (
    <div
      className="space-y-8 max-w-7xl mx-auto pb-16 animate-pulse"
      aria-busy="true"
      aria-label="Loading Question Bank"
    >
      {/* Header placeholder */}
      <div className="space-y-2">
        <div className="h-3.5 w-60 rounded bg-violet-500/20" />
        <div className="h-9 w-72 rounded-lg bg-white/10" />
        <div className="h-4 w-96 max-w-full rounded bg-white/5" />
      </div>

      {/* 5 Timeframe Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-[#10131f]/70 border border-white/10 flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-4 h-4 rounded bg-white/10" />
              <div className="w-11 h-5 rounded-full bg-white/10" />
            </div>
            <div className="space-y-1.5">
              <div className="h-4 w-28 rounded bg-white/10" />
              <div className="h-3 w-16 rounded bg-white/5" />
            </div>
            <div className="space-y-1 pt-0.5">
              <div className="h-2.5 w-full rounded bg-white/5" />
              <div className="h-2.5 w-4/5 rounded bg-white/5" />
            </div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-[#10131f]/70 border border-white/10 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="h-9 w-full md:w-80 rounded-xl bg-[#0c0e17] border border-white/10" />
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="h-9 w-44 rounded-xl bg-[#0c0e17] border border-white/10" />
          <div className="h-9 w-32 rounded-xl bg-[#0c0e17] border border-white/10" />
          <div className="h-9 w-36 rounded-xl bg-[#0c0e17] border border-white/10" />
          <div className="h-9 w-36 rounded-xl bg-[#0c0e17] border border-white/10" />
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl bg-[#10131f]/70 border border-white/10 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div className="h-3.5 w-44 rounded bg-white/10" />
          <div className="hidden sm:block h-3 w-48 rounded bg-white/5" />
        </div>

        <div className="divide-y divide-white/5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-2.5 h-2.5 rounded-full bg-white/10 shrink-0" />
                <div className="h-4 w-56 max-w-[60%] rounded bg-white/10" />
              </div>
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                <div className="h-5 w-14 rounded-full bg-white/10" />
                <div className="h-5 w-12 rounded-full bg-white/5" />
                <div className="h-5 w-24 rounded-md bg-violet-500/15" />
                <div className="h-5 w-28 rounded-md bg-white/5" />
                <div className="h-4 w-12 rounded bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
