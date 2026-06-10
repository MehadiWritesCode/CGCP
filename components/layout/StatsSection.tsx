const stats = [
  { label: "মোট রিপোর্ট", value: "১২,৪৩০+" },
  { label: "সমাধান হয়েছে", value: "৮,৯২০+" },
  { label: "নিবন্ধিত নাগরিক", value: "৫০,০০০+" },
  { label: "সমাধানের হার", value: "৭২%" },
];

export default function StatsSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-10">
      <div className="bg-green-600 rounded-2xl py-8 sm:py-10 px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-2xl sm:text-3xl font-bold text-white">
                {s.value}
              </p>
              <p className="text-green-200 text-xs sm:text-sm mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
