export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4 animate-pulse">
        <div className="h-11 bg-gray-200 rounded-lg" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-7 w-20 bg-gray-200 rounded-full" />
          ))}
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-4 space-y-3"
          >
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
            <div className="h-3 w-1/3 bg-gray-200 rounded" />
            <div className="h-3 w-full bg-gray-200 rounded" />
            <div className="h-9 w-full bg-gray-200 rounded-lg" />
          </div>
        ))}
      </main>
    </div>
  );
}
