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

import type { Browser } from "puppeteer-core";

let browserInstance: Browser | null = null;
let launchPromise: Promise<Browser> | null = null;

const viewport = {
  width: 1920,
  height: 1080,
  deviceScaleFactor: 1,
  isMobile: false,
  hasTouch: false,
  isLandscape: true,
};

async function launchBrowser(): Promise<Browser> {
  const isProd = process.env.NODE_ENV === "production" || !!process.env.VERCEL;

  if (isProd) {
    const chromium = (await import("@sparticuz/chromium")).default;
    const puppeteerCore = (await import("puppeteer-core")).default;

    return puppeteerCore.launch({
      args: await puppeteerCore.defaultArgs({
        args: chromium.args,
        headless: "shell",
      }),
      defaultViewport: viewport,
      executablePath: await chromium.executablePath(),
      headless: "shell",
    }) as Promise<Browser>;
  }

  // Local dev
  const puppeteer = (await import("puppeteer")).default;
  return puppeteer.launch({
    headless: true,
    defaultViewport: viewport,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  }) as unknown as Promise<Browser>;
}

export async function getBrowser(): Promise<Browser> {
  if (browserInstance?.connected) {
    return browserInstance;
  }

  if (!launchPromise) {
    launchPromise = launchBrowser().then((b) => {
      browserInstance = b;
      launchPromise = null;
      b.on("disconnected", () => {
        browserInstance = null;
      });
      return b;
    });
  }

  return launchPromise;
}
