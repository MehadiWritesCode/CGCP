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

import { useCallback, useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/client";
import type { ReportFormData } from "@/lib/schemas/citizen/reportSchema";

/**
 * Saves the text part of the new-report form to localStorage so a dropped
 * connection / accidental refresh / closed tab does not lose what the citizen
 * typed. Photos and the location dropdowns are intentionally NOT stored
 * (files can't be persisted; the dropdowns cascade-reset on restore).
 *
 * - Key is per user, so a shared phone never shows one person's draft to another.
 * - A draft expires after 7 days.
 * - All storage access is try/catch-guarded (private mode, quota, blocked storage).
 */

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SAVE_DEBOUNCE_MS = 500;

type DraftFields = Pick<
  ReportFormData,
  "title" | "description" | "address" | "is_anonymous" | "is_emergency"
>;

interface StoredDraft {
  savedAt: number;
  values: Partial<DraftFields>;
}

function hasContent(v: Partial<DraftFields>): boolean {
  return Boolean(
    v.title?.trim() ||
      v.description?.trim() ||
      v.address?.trim() ||
      v.is_emergency ||
      v.is_anonymous,
  );
}

export function useReportDraft(
  methods: UseFormReturn<ReportFormData>,
  userId?: string,
) {
  const t = useT();
  const key = `cgcp:report-draft:v1:${userId ?? "anon"}`;
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const disabledRef = useRef(false); // set after a successful submit

  const clearDraft = useCallback(() => {
    disabledRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage unavailable — nothing to clear */
    }
  }, [key]);

  // 1) Restore once on mount (runs BEFORE the save subscription below).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const draft = JSON.parse(raw) as StoredDraft;
      if (
        !draft?.values ||
        typeof draft.savedAt !== "number" ||
        Date.now() - draft.savedAt > DRAFT_TTL_MS ||
        !hasContent(draft.values)
      ) {
        localStorage.removeItem(key);
        return;
      }

      const v = draft.values;
      if (typeof v.title === "string") methods.setValue("title", v.title);
      if (typeof v.description === "string")
        methods.setValue("description", v.description);
      if (typeof v.address === "string") methods.setValue("address", v.address);
      if (typeof v.is_anonymous === "boolean")
        methods.setValue("is_anonymous", v.is_anonymous);
      if (typeof v.is_emergency === "boolean")
        methods.setValue("is_emergency", v.is_emergency);

      toast.info(t("rn.draftRestored"), {
        action: {
          label: t("common.undo"),
          onClick: () => {
            methods.reset({ is_anonymous: false, is_emergency: false });
            try {
              localStorage.removeItem(key);
            } catch {
              /* ignore */
            }
          },
        },
      });
    } catch {
      /* corrupt JSON or blocked storage — start with an empty form */
    }
    // intentionally once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) Debounced save on every change.
  useEffect(() => {
    const sub = methods.watch((values) => {
      if (disabledRef.current) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (disabledRef.current) return;
        const draftValues: Partial<DraftFields> = {
          title: values.title ?? "",
          description: values.description ?? "",
          address: values.address ?? "",
          is_anonymous: Boolean(values.is_anonymous),
          is_emergency: Boolean(values.is_emergency),
        };
        try {
          if (!hasContent(draftValues)) {
            localStorage.removeItem(key);
            return;
          }
          const payload: StoredDraft = {
            savedAt: Date.now(),
            values: draftValues,
          };
          localStorage.setItem(key, JSON.stringify(payload));
        } catch {
          /* quota / private mode — drafts are best-effort */
        }
      }, SAVE_DEBOUNCE_MS);
    });
    return () => {
      sub.unsubscribe();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [methods, key]);

  return { clearDraft };
}
