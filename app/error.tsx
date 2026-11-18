/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// app/error.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 items-center justify-center px-6 text-center">
      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center mb-6">
        <AlertTriangle className="w-10 h-10 text-red-400" />
      </div>

      {/* Text */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        কিছু একটা ভুল হয়েছে
      </h1>
      <p className="text-gray-500 text-sm leading-relaxed max-w-xs mb-8">
        সাময়িক সমস্যার কারণে পেজটি লোড হয়নি। আবার চেষ্টা করুন অথবা হোমে ফিরে
        যান।
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
        <Button
          onClick={reset}
          className="w-full gap-2 bg-red-500 hover:bg-red-600"
        >
          <RefreshCw className="w-4 h-4" />
          আবার চেষ্টা করুন
        </Button>
        <Link href="/" className="w-full">
          <Button variant="outline" className="w-full gap-2">
            <Home className="w-4 h-4" />
            হোমে যান
          </Button>
        </Link>
      </div>

      {/* Digest for debugging */}
      {error.digest && (
        <p className="mt-10 text-xs text-gray-300 font-mono">
          ERR — {error.digest}
        </p>
      )}
    </div>
  );
}
