export default function ComplaintsLoading() {
  return (
    <div
      className="flex flex-col min-h-screen bg-gray-50"
      style={{ paddingBottom: "calc(56px + 1.25rem)" }}
    >
      {/* Topbar */}
      <div className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="h-5 w-24 rounded-md shimmer" />
          <div className="w-9 h-9 rounded-full shimmer" />
        </div>
      </div>

      <main className="flex-1 py-4 max-w-4xl w-full mx-auto space-y-3 px-4 md:px-6">
        {/* New Complaint Button */}
        <div className="w-full h-[52px] rounded-2xl shimmer" />

        {/* Complaints List */}
        <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
          {/* List Header */}
          <div className="px-4 pt-4 pb-3 border-b border-gray-50 flex items-center justify-between">
            <div className="h-4 w-28 rounded-md shimmer" />
            <div className="h-3 w-8 rounded-md shimmer" />
          </div>

          {/* Complaint rows */}
          <div className="divide-y divide-gray-50">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-4 py-4 space-y-2">
                {/* Subject + status badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="h-4 w-3/5 rounded-md shimmer" />
                  <div className="h-5 w-20 rounded-full shimmer shrink-0" />
                </div>
                {/* Body — 2 lines */}
                <div className="space-y-1.5">
                  <div className="h-3 w-full rounded-md shimmer" />
                  <div className="h-3 w-4/5 rounded-md shimmer" />
                </div>
                {/* Dept pill + date */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="h-4 w-24 rounded-full shimmer" />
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
