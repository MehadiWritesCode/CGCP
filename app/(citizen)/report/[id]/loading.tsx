export default function ReportDetailLoading() {
  return (
    <div className="flex flex-col min-h-screen pb-24 md:pb-6">
      {/* Topbar */}
      <div className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg shimmer" />
          <div className="h-5 w-28 rounded-md shimmer" />
        </div>
      </div>

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Back link */}
        <div className="h-4 w-24 rounded-md shimmer" />

        {/* ReportHeader — badges, title, meta, category pill */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="h-6 w-20 rounded-full shimmer" />
            <div className="h-6 w-14 rounded-full shimmer" />
          </div>
          <div className="h-6 w-3/4 rounded-md shimmer" />
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            <div className="h-4 w-28 rounded-md shimmer" />
            <div className="h-4 w-36 rounded-md shimmer" />
            <div className="h-4 w-20 rounded-md shimmer" />
          </div>
          <div className="h-6 w-24 rounded-full shimmer" />
        </div>

        {/* Upvote + Share buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="h-9 w-28 rounded-lg shimmer" />
          <div className="h-9 w-24 rounded-lg shimmer" />
        </div>

        {/* Description card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
          <div className="h-4 w-16 rounded-md shimmer mb-3" />
          <div className="h-3 w-full rounded-md shimmer" />
          <div className="h-3 w-11/12 rounded-md shimmer" />
          <div className="h-3 w-4/5 rounded-md shimmer" />
          <div className="h-3 w-3/4 rounded-md shimmer" />
        </div>

        {/* MediaGallery — header + 3 aspect-square images */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="h-4 w-36 rounded-md shimmer mb-3" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-square rounded-lg shimmer" />
            ))}
          </div>
        </div>

        {/* AIVerdict — colored box: title row + confidence bar + verdict text + timestamp */}
        <div className="rounded-xl border border-gray-200 p-4 space-y-2 bg-gray-50">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="h-4 w-24 rounded-md shimmer" />
              <div className="h-4 w-14 rounded-full shimmer" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 rounded-full shimmer" />
              <div className="h-3 w-16 rounded-md shimmer" />
            </div>
          </div>
          <div className="h-3 w-full rounded-md shimmer" />
          <div className="h-3 w-5/6 rounded-md shimmer" />
          <div className="h-3 w-28 rounded-md shimmer" />
        </div>

        {/* AssignedDepartment — icon+title, name/type/date, call button */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-1.5 mb-3">
            <div className="w-4 h-4 rounded shimmer" />
            <div className="h-4 w-32 rounded-md shimmer" />
          </div>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="space-y-1.5">
              <div className="h-4 w-40 rounded-md shimmer" />
              <div className="h-3 w-28 rounded-md shimmer" />
              <div className="h-3 w-32 rounded-md shimmer" />
            </div>
            <div className="h-8 w-28 rounded-lg shimmer" />
          </div>
        </div>

        {/* ReportTimeline — 4 steps with circle indicator + connector line */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="h-4 w-20 rounded-md shimmer mb-5" />
          <div className="relative">
            <div className="absolute left-3 top-3 bottom-3 w-px bg-gray-100" />
            <div className="space-y-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-start gap-4 relative">
                  <div className="w-7 h-7 rounded-full shimmer z-10 shrink-0" />
                  <div className="pt-1 space-y-1.5">
                    <div className="h-4 w-36 rounded-md shimmer" />
                    <div className="h-3 w-24 rounded-md shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* UpdateHistory — header + 2 update rows (avatar, name+badge, note, time) */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="h-4 w-36 rounded-md shimmer mb-4" />
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className={`flex gap-3 pb-4 ${i === 0 ? "border-b border-gray-50" : ""}`}
              >
                <div className="w-8 h-8 rounded-full shimmer shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="h-3.5 w-24 rounded-md shimmer" />
                    <div className="h-4 w-16 rounded-full shimmer" />
                  </div>
                  <div className="h-3 w-full rounded-md shimmer" />
                  <div className="h-3 w-4/5 rounded-md shimmer" />
                  <div className="h-3 w-28 rounded-md shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        .shimmer {
          background: linear-gradient(
            90deg,
            #f3f4f6 0%,
            #e5e7eb 50%,
            #f3f4f6 100%
          );
          background-size: 1000px 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}
