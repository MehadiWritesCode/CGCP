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

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare } from "lucide-react";
import { useLocale, useT } from "@/lib/i18n/client";
import { dateLocale, localizeDigits } from "@/lib/i18n/translate";
import StarRating from "./StarRating";

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  } | null;
}

interface HospitalReviewsProps {
  hospitalId: string;
  initialCount?: number;
  initialAvg?: number | null;
}

const REVIEW_SELECT =
  "id, user_id, rating, comment, created_at, profiles(full_name, avatar_url)";

export default function HospitalReviews({
  hospitalId,
  initialCount = 0,
  initialAvg = null,
}: HospitalReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [avgRating, setAvgRating] = useState<number | null>(initialAvg);

  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const t = useT();
  const locale = useLocale();

  const load = useCallback(async (): Promise<string | null> => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const uid = user?.id ?? null;
    setUserId(uid);

    const { data } = await supabase
      .from("hospital_reviews")
      .select(REVIEW_SELECT)
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });

    const list = (data as unknown as Review[]) ?? [];
    setReviews(list);
    setCount(list.length);
    setAvgRating(
      list.length > 0
        ? Math.round(
            (list.reduce((sum, r) => sum + r.rating, 0) / list.length) * 10,
          ) / 10
        : null,
    );

    const mine = uid ? (list.find((r) => r.user_id === uid) ?? null) : null;
    setExistingReview(mine);
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment ?? "");
    }

    setLoaded(true);
    setLoading(false);
    return uid;
  }, [supabase, hospitalId]);

  async function handleToggleList() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (!loaded) await load();
  }

  async function handleWrite() {
    const uid = loaded ? userId : await load();
    if (!uid) {
      router.push("/login");
      return;
    }
    setShowForm(true);
  }

  async function handleSubmit() {
    if (!userId || rating === 0) return;
    setSubmitting(true);

    if (existingReview) {
      await supabase
        .from("hospital_reviews")
        .update({ rating, comment: comment.trim() || null })
        .eq("id", existingReview.id);
    } else {
      await supabase.from("hospital_reviews").insert({
        hospital_id: hospitalId,
        user_id: userId,
        rating,
        comment: comment.trim() || null,
      });
    }

    setSubmitting(false);
    setShowForm(false);
    await load();
  }

  async function handleDelete() {
    if (!existingReview) return;
    await supabase
      .from("hospital_reviews")
      .delete()
      .eq("id", existingReview.id);
    setExistingReview(null);
    setRating(0);
    setComment("");
    await load();
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString(dateLocale(locale), {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <div className="pt-2 border-t border-gray-100 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">
            {count === 1
              ? t("hosp.rv.countOne")
              : t("hosp.rv.count", { n: localizeDigits(count, locale) })}
            {avgRating && (
              <span className="ml-1.5 font-medium text-gray-700">
                · ★ {localizeDigits(avgRating, locale)}
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {count > 0 && (
            <button
              onClick={handleToggleList}
              className="text-xs text-gray-500 hover:underline"
            >
              {expanded ? t("hosp.rv.hide") : t("hosp.rv.show")}
            </button>
          )}
          {!showForm && (
            <button
              onClick={handleWrite}
              className="text-xs text-green-600 hover:underline"
            >
              {existingReview ? t("hosp.rv.edit") : t("hosp.rv.add")}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="bg-gray-50 rounded-lg p-3 space-y-2.5">
          <div className="space-y-1">
            <p className="text-xs text-gray-500">{t("hosp.rv.rate")}</p>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <Textarea
            placeholder={t("hosp.rv.placeholder")}
            className="text-xs min-h-[70px] resize-none"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="h-8 text-xs bg-green-600 hover:bg-green-700"
              disabled={rating === 0 || submitting}
              onClick={handleSubmit}
            >
              {submitting && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
              {existingReview ? t("hosp.rv.update") : t("hosp.rv.submit")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={() => {
                setShowForm(false);
                if (existingReview) {
                  setRating(existingReview.rating);
                  setComment(existingReview.comment ?? "");
                }
              }}
            >
              {t("common.cancel")}
            </Button>
            {existingReview && (
              <button
                onClick={handleDelete}
                className="text-xs text-red-500 hover:underline ml-auto"
              >
                {t("hosp.rv.delete")}
              </button>
            )}
          </div>
        </div>
      )}

      {expanded &&
        (loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-4 h-4 animate-spin text-gray-300" />
          </div>
        ) : reviews.length > 0 ? (
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {reviews.map((review) => (
              <div key={review.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700">
                      {review.profiles?.full_name ?? t("hosp.rv.user")}
                    </span>
                    <StarRating value={review.rating} readonly size="sm" />
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatDate(review.created_at)}
                  </span>
                </div>
                {review.comment && (
                  <p className="text-xs text-gray-600">{review.comment}</p>
                )}
                <div className="border-b border-gray-50" />
              </div>
            ))}
          </div>
        ) : null)}
    </div>
  );
}
