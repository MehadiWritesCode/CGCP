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

import type { Translator } from "@/lib/i18n/translate";

// Sessions saved before localization stored the Bangla default title.
const LEGACY_DEFAULT_TITLE = "নতুন চ্যাট";

export function sessionTitle(title: string, t: Translator): string {
  return !title || title === LEGACY_DEFAULT_TITLE ? t("cb.newChat") : title;
}
