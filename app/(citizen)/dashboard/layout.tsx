import { BottomNav } from "@/components/layout/citizen/Bottom-nav";
import { Sidebar } from "@/components/layout/citizen/Sidebar";

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="md:ml-64 flex flex-col min-h-screen">{children}</div>

      {/* Mobile Bottom Nav */}
      <BottomNav />
    </div>
  );
}
