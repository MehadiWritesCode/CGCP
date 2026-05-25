import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">স</span>
            </div>
            <span className="font-semibold text-gray-800 tracking-wide">
              CGCP
            </span>
          </Link>

          <Link href="/">
            <Button variant="ghost" className="text-sm text-gray-600 gap-1">
              ← হোমপেজে ফিরুন
            </Button>
          </Link>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
        © ২০২৪ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম
      </footer>
    </div>
  );
}
