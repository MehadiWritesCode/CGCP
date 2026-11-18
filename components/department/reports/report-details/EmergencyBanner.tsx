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

import { AlertTriangle } from "lucide-react";

export function EmergencyBanner() {
  return (
    <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
      <AlertTriangle className="w-5 h-5 text-red-600" />
      <div>
        <h3 className="font-semibold text-red-900">জরুরি রিপোর্ট</h3>
        <p className="text-sm text-red-700">
          এই রিপোর্টটি জরুরি হিসাবে চিহ্নিত করা হয়েছে
        </p>
      </div>
    </div>
  );
}
