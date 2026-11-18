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

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const useInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    console.log(
      "🔍 useInstallPrompt mounted - listening for beforeinstallprompt",
    );

    const handler = (e: Event) => {
      console.log("✅ beforeinstallprompt event fired!");
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    const appInstalledHandler = () => {
      console.log("✅ App installed!");
      setCanInstall(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", appInstalledHandler);

    // Check manifest
    fetch("/manifest.webmanifest")
      .then((res) => {
        console.log("✅ Manifest loaded:", res.status);
        return res.json();
      })
      .then((manifest) => {
        console.log("📋 Manifest:", manifest);
      })
      .catch((err) => {
        console.error("❌ Manifest error:", err);
      });

    // Check service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          console.log(`✅ Service Workers registered: ${registrations.length}`);
          registrations.forEach((reg) => console.log("  -", reg.scope));
        })
        .catch((err) => console.error("❌ Service Worker error:", err));
    } else {
      console.error("❌ Service Workers not supported");
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", appInstalledHandler);
    };
  }, []);

  const handleInstall = async () => {
    console.log("🔧 Install button clicked");
    if (!deferredPrompt) {
      console.error("❌ deferredPrompt is null!");
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`✅ User response: ${outcome}`);
    setDeferredPrompt(null);
  };

  return { canInstall, handleInstall };
};
