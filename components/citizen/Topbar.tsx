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

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useT } from "@/lib/i18n/client";

interface TopbarProps {
  title?: string;
  userName?: string;
  avatarUrl?: string | null;
  hasUnreadNotifications?: boolean;
}

export function Topbar({
  title,
  userName,
  avatarUrl,
  hasUnreadNotifications = false,
}: TopbarProps) {
  const t = useT();
  const [avatarError, setAvatarError] = useState(false);
  const showImage = Boolean(avatarUrl) && !avatarError;

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-gray-100 h-16">
      <div className="h-full w-full max-w-6xl mx-auto px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Mobile logo — tap to go to the public home page */}
          <Link
            href="/"
            aria-label={t("cnav.goHome")}
            className="md:hidden flex items-center gap-2 active:scale-90 transition-transform"
          >
            <div className="w-7 h-7 rounded-md overflow-hidden">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={28}
                height={28}
                className="w-full h-full object-cover"
              />
            </div>
          </Link>
          <h1 className="font-semibold text-gray-900 text-lg">
            {title ?? t("cnav.dashboard")}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Link href="/notifications">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-4 h-4 text-gray-500" />
              {hasUnreadNotifications && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </Button>
          </Link>
          {userName && (
            <Link href="/profile">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
                {showImage ? (
                  <Image
                    src={avatarUrl as string}
                    alt={userName}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <span className="text-green-700 text-xs font-semibold">
                    {userName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
