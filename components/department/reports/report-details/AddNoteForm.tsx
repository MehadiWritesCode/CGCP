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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AddNoteFormProps {
  reportId: string;
  onAction: (formData: FormData) => Promise<void>;
}

export function AddNoteForm({ reportId, onAction }: AddNoteFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>নোট যোগ করুন</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onAction} className="space-y-3">
          <input type="hidden" name="reportId" value={reportId} />

          <textarea
            name="note"
            placeholder="আপনার নোট..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            rows={3}
            required
          />

          <button
            type="submit"
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            নোট যোগ করুন
          </button>
        </form>
      </CardContent>
    </Card>
  );
}
