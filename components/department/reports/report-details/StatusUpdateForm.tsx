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

interface StatusUpdateFormProps {
  reportId: string;
  status: string;
  onAction: (formData: FormData) => Promise<void>;
}

export function StatusUpdateForm({
  reportId,
  status,
  onAction,
}: StatusUpdateFormProps) {
  // DEBUG: check incoming props — verify reportId isn't empty and status is expected
  console.log("[StatusUpdateForm] props:", { reportId, status });

  const allowedStatuses = ["assigned", "in_progress", "reopened"];

  if (!allowedStatuses.includes(status)) {
    console.log(
      `[StatusUpdateForm] status "${status}" not in allowedStatuses, returning null (form not rendered).`,
    );
    return null;
  }

  // // DEBUG: wrapper to log FormData on submit
  // async function handleAction(formData: FormData) {
  //   const debugData = {
  //     reportId: formData.get("reportId"),
  //     newStatus: formData.get("newStatus"),
  //     note: formData.get("note"),
  //   };
  //   console.log("[StatusUpdateForm] submitting formData:", debugData);

  //   if (!debugData.newStatus) {
  //     console.error(
  //       "[StatusUpdateForm] newStatus is empty! Check the select element's name/value.",
  //     );
  //   }

  //   try {
  //     await onAction(formData);
  //     console.log("[StatusUpdateForm] onAction completed successfully");
  //   } catch (err) {
  //     console.error("[StatusUpdateForm] onAction threw an error:", err);
  //   }
  // }

  return (
    <Card>
      <CardHeader>
        <CardTitle>স্থিতি আপডেট করুন</CardTitle>
      </CardHeader>
      <CardContent>
        {/* DEBUG: shows current status in UI, remove before production */}
        {process.env.NODE_ENV !== "production" && (
          <p className="text-xs text-gray-400 mb-2">
            [debug] current status: <code>{status}</code>
          </p>
        )}

        <form action={onAction} className="space-y-4">
          <input type="hidden" name="reportId" value={reportId} />

          <div>
            <label className="text-sm font-medium text-gray-900 block mb-2">
              নতুন স্থিতি
            </label>
            <select
              name="newStatus"
              defaultValue={status}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {status === "assigned" && (
                <>
                  <option value="assigned">নির্ধারিত</option>
                  <option value="in_progress">চলমান</option>
                </>
              )}
              {status === "in_progress" && (
                <>
                  <option value="in_progress">চলমান</option>
                  <option value="resolved">সমাধান হয়েছে</option>
                </>
              )}
              {status === "reopened" && (
                <>
                  <option value="reopened">পুনরায় খোলা</option>
                  <option value="in_progress">চলমান</option>
                  <option value="resolved">সমাধান হয়েছে</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-900 block mb-2">
              নোট (ঐচ্ছিক)
            </label>
            <textarea
              name="note"
              placeholder="কাজের অগ্রগতি সম্পর্কে নোট..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              rows={3}
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
          >
            স্থিতি আপডেট করুন
          </button>
        </form>
      </CardContent>
    </Card>
  );
}
