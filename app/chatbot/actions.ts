"use server";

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

import Groq from "groq-sdk";
import { createClient } from "@/lib/supabase/client";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

const EMBEDDING_SERVICE_URL = process.env.EMBEDDING_SERVICE_URL!;

interface Message {
  role: "user" | "assistant";
  content: string;
}

async function getEmbedding(text: string): Promise<number[] | null> {
  try {
    const res = await fetch(`${EMBEDDING_SERVICE_URL}/embed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(60000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.embedding ?? null;
  } catch (e) {
    console.error("Embedding service error:", e);
    return null;
  }
}

async function retrieveLawContext(query: string): Promise<string> {
  const queryEmbedding = await getEmbedding(query);
  if (!queryEmbedding) return "";

  const supabase = createClient();

  const { data, error } = await supabase.rpc("match_laws", {
    query_embedding: JSON.stringify(queryEmbedding),
    match_threshold: 0.5,
    match_count: 5,
  });

  if (error || !data || data.length === 0) return "";

  return data
    .map(
      (d: { title: string; content: string }) =>
        `[উৎস: ${d.title}]\n${d.content}`,
    )
    .join("\n\n---\n\n");
}

export async function sendChatMessage(messages: Message[], topic: string) {
  const lastUserMessage = messages[messages.length - 1]?.content ?? "";

  let lawContext = "";
  if (
    topic === "আইন" ||
    /আইন|ধারা|কানুন|অধিকার|মামলা|শাস্তি|জরিমানা/.test(lastUserMessage)
  ) {
    lawContext = await retrieveLawContext(lastUserMessage);
  }

  const systemPrompt = `তুমি CGCP (নাগরিক সরকার সংযোগ প্ল্যাটফর্ম) এর AI সহায়ক। তুমি বাংলাদেশের নাগরিকদের সাহায্য করো।

তোমার বিশেষজ্ঞতার ক্ষেত্র:
- আইন: বাংলাদেশের আইন, নাগরিক অধিকার, আইনি পরামর্শ
- স্বাস্থ্য: স্বাস্থ্য পরামর্শ, রোগের লক্ষণ, প্রতিকার
- কৃষি: ফসল, সার, কৃষি পদ্ধতি, আবহাওয়া
- শিক্ষা: পরীক্ষা, ভর্তি, বৃত্তি, শিক্ষা প্রতিষ্ঠান
- সাধারণ: যেকোনো নাগরিক সেবা সম্পর্কিত প্রশ্ন

বর্তমান বিষয়: ${topic}

${lawContext ? `নিচের আইনি তথ্য থেকে উত্তর দাও (প্রয়োজনে ধারা ও সূত্র উল্লেখ করো):\n\n${lawContext}\n\n` : ""}

নির্দেশনা:
- সবসময় বাংলায় উত্তর দাও
- সহজ ও স্পষ্ট ভাষা ব্যবহার করো
- ভুল তথ্য দেওয়া থেকে বিরত থাকো
- প্রদত্ত আইনি তথ্যের বাইরে অনুমান করে আইনি ধারা উল্লেখ করো না
- জরুরি স্বাস্থ্য সমস্যায় ডাক্তারের পরামর্শ নিতে বলো`;

  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      max_tokens: 1024,
      temperature: 0.7,
      // Keep GPT-OSS's internal reasoning out of the reply shown to users
      include_reasoning: false,
    });

    return {
      success: true,
      message: response.choices[0]?.message?.content ?? "উত্তর পাওয়া যায়নি।",
    };
  } catch {
    return { success: false, message: "সার্ভার সমস্যা হয়েছে" };
  }
}
