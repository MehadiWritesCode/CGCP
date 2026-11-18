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

// components/citizen/report-details/ReopenButton.tsx
"use client";

import { useState, useTransition } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { reopenReportAction } from "@/app/(citizen)/report/[id]/actions";
import { toast } from "sonner";

interface ReopenButtonProps {
  reportId: string;
}

export function ReopenButton({ reportId }: ReopenButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await reopenReportAction(reportId);
      if (result.success) {
        toast.success("রিপোর্টটি পুনরায় খোলা হয়েছে।");
        setOpen(false);
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="border-yellow-300 text-yellow-700 hover:bg-yellow-100 gap-1.5"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        পুনরায় খুলুন
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>রিপোর্ট পুনরায় খুলবেন?</DialogTitle>
            <DialogDescription className="text-gray-500 text-sm leading-relaxed">
              এই রিপোর্টটি আবার সক্রিয় হবে এবং কর্তৃপক্ষ পুনরায় পর্যালোচনা
              করবে। নিশ্চিত হলে এগিয়ে যান।
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 flex-row justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              বাতিল
            </Button>
            <Button
              size="sm"
              onClick={handleConfirm}
              disabled={isPending}
              className="bg-yellow-500 hover:bg-yellow-600 text-white"
            >
              {isPending ? "অপেক্ষা করুন..." : "হ্যাঁ, খুলুন"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
