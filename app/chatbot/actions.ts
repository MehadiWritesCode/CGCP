"use server";

import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function sendChatMessage(messages: Message[], topic: string) {
  const systemPrompt = `তুমি CGCP (নাগরিক সরকার সংযোগ প্ল্যাটফর্ম) এর AI সহায়ক। তুমি বাংলাদেশের নাগরিকদের সাহায্য করো।

তোমার বিশেষজ্ঞতার ক্ষেত্র:
- আইন: বাংলাদেশের আইন, নাগরিক অধিকার, আইনি পরামর্শ
- স্বাস্থ্য: স্বাস্থ্য পরামর্শ, রোগের লক্ষণ, প্রতিকার
- কৃষি: ফসল, সার, কৃষি পদ্ধতি, আবহাওয়া
- শিক্ষা: পরীক্ষা, ভর্তি, বৃত্তি, শিক্ষা প্রতিষ্ঠান
- সাধারণ: যেকোনো নাগরিক সেবা সম্পর্কিত প্রশ্ন

বর্তমান বিষয়: ${topic}

নির্দেশনা:
- সবসময় বাংলায় উত্তর দাও
- সহজ ও স্পষ্ট ভাষা ব্যবহার করো
- ভুল তথ্য দেওয়া থেকে বিরত থাকো
- জরুরি স্বাস্থ্য সমস্যায় ডাক্তারের পরামর্শ নিতে বলো`;

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      max_tokens: 1024,
      temperature: 0.7,
    });

    return {
      success: true,
      message: response.choices[0]?.message?.content ?? "উত্তর পাওয়া যায়নি।",
    };
  } catch {
    return { success: false, message: "সার্ভার সমস্যা হয়েছে" };
  }
}
