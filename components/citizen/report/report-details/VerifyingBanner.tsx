"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface Props {
  active: boolean;
}

const POLL_MS = 3000;
const MAX_POLLS = 40; // ~2 minute por stop

export function VerifyingBanner({ active }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    let count = 0;
    const id = setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= MAX_POLLS) clearInterval(id);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [active, router]);

  if (!active) return null;

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3">
      <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-blue-800">
          রিপোর্ট জমা হয়েছে — AI যাচাই চলছে
        </p>
        <p className="text-xs text-blue-600 mt-0.5">
          আপনার রিপোর্টটি যাচাইয়ের জন্য পাঠানো হয়েছে। ফলাফল এলে এই পেজ নিজে
          থেকেই আপডেট হবে, আপনাকে অপেক্ষা করতে হবে না।
        </p>
      </div>
    </div>
  );
}
