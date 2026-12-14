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

// components/citizen/notifications/ui/MarkAllReadButton.tsx

"use client";

import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead } from "@/app/(citizen)/notifications/actions";
import { useTransition } from "react";
import { useT } from "@/lib/i18n/client";

interface Props {
  userId: string;
  unreadCount: number;
}

export function MarkAllReadButton({ userId, unreadCount }: Props) {
  const t = useT();
  const [isPending, startTransition] = useTransition();

  if (unreadCount === 0) return null;
  function handleClick() {
    startTransition(async () => {
      await markAllNotificationsRead(userId);
    });
  }

  return (
    <Button
      variant="outline"
      className="text-xs h-8 gap-1.5 text-green-600 border-green-200"
      onClick={handleClick}
      disabled={isPending}
    >
      <CheckCheck className="w-3.5 h-3.5" />
      {isPending ? t("nt.updating") : t("nt.markAll")}
    </Button>
  );
}
