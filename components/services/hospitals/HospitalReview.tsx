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

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare } from "lucide-react";
import StarRating from "./StarRating";

interface Review {
  id: string;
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
}

export default function HospitalReviews({ hospitalId }: HospitalReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [avgRating, setAvgRating] = useState<number | null>(null);

  const supabase = createClient();
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const { data } = await supabase
      .from("hospital_reviews")
      .select(
        "id, rating, comment, created_at, profiles(full_name, avatar_url)",
      )
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });

    const list = (data as Review[]) ?? [];
    setReviews(list);

    if (list.length > 0) {
      const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
      setAvgRating(Math.round(avg * 10) / 10);
    }

    if (user) {
      const { data: myReview } = await supabase
        .from("hospital_reviews")
        .select(
          "id, rating, comment, created_at, profiles(full_name, avatar_url)",
        )
        .eq("hospital_id", hospitalId)
        .eq("user_id", user.id)
        .single();

      if (myReview) {
        setExistingReview(myReview as Review);
        setRating(myReview.rating);
        setComment(myReview.comment ?? "");
      }
    }

    setLoading(false);
  }, [hospitalId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit() {
    if (!userId || rating === 0) return;
    setSubmitting(true);

    const payload = {
      hospital_id: hospitalId,
      user_id: userId,
      rating,
      comment: comment.trim() || null,
    };

    if (existingReview) {
      await supabase
        .from("hospital_reviews")
        .update({ rating, comment: comment.trim() || null })
        .eq("id", existingReview.id);
    } else {
      await supabase.from("hospital_reviews").insert(payload);
    }

    setSubmitting(false);
    setShowForm(false);
    load();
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
    load();
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <div className="pt-2 border-t border-gray-100 space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">
            {reviews.length}টি রিভিউ
            {avgRating && (
              <span className="ml-1.5 font-medium text-gray-700">
                · ★ {avgRating}
              </span>
            )}
          </span>
        </div>

        {!showForm && (
          <button
            onClick={() => {
              if (!userId) {
                router.push("/login");
                return;
              }
              setShowForm(true);
            }}
            className="text-xs text-green-600 hover:underline"
          >
            {existingReview ? "রিভিউ সম্পাদনা করুন" : "+ রিভিউ দিন"}
          </button>
        )}
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="bg-gray-50 rounded-lg p-3 space-y-2.5">
          <div className="space-y-1">
            <p className="text-xs text-gray-500">রেটিং দিন</p>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <Textarea
            placeholder="আপনার অভিজ্ঞতা লিখুন... (ঐচ্ছিক)"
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
              {existingReview ? "আপডেট করুন" : "জমা দিন"}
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
              বাতিল
            </Button>
            {existingReview && (
              <button
                onClick={handleDelete}
                className="text-xs text-red-500 hover:underline ml-auto"
              >
                মুছে দিন
              </button>
            )}
          </div>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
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
                    {review.profiles?.full_name ?? "ব্যবহারকারী"}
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
      ) : null}
    </div>
  );
}
