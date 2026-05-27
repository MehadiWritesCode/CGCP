import { Sidebar } from "@/components/layout/citizen/Sidebar";
import { BottomNav } from "@/components/layout/citizen/Bottom-nav";

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="md:ml-64 flex flex-col min-h-screen">{children}</div>
      <BottomNav />
    </div>
  );
}
