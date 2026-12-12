"use client";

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


// Must be rendered INSIDE a <Link>. While that link's navigation is in flight
// (slow network, page not prefetched yet) the icon turns into a spinner, so a
// tap gives immediate feedback instead of looking frozen.
import { useLinkStatus } from "next/link";
import { Loader2, type LucideIcon } from "lucide-react";

export function PendingIcon({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  const { pending } = useLinkStatus();
  if (pending) {
    return <Loader2 className={`${className ?? ""} animate-spin`} aria-hidden />;
  }
  return <Icon className={className} aria-hidden />;
}
