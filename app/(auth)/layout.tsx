// app/(auth)/layout.tsx
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white sm:bg-gray-50">
      {/* Navbar — sticky */}
      <nav className="bg-white border-b border-gray-100 px-4 sm:px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md overflow-hidden">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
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

      {/* Page Content — mobile: no padding, desktop: centered */}
      <main className="flex-1 flex items-start sm:items-center justify-center px-0 sm:px-4 py-0 sm:py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
        © ২০২6 CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম
      </footer>
    </div>
  );
}
