import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

interface TextContent {
  type: "text";
  text: string;
}

interface ImageContent {
  type: "image";
  source: {
    type: "base64";
    media_type: string;
    data: string;
  };
}

type MessageContent = TextContent | ImageContent;

interface ChatMessage {
  role: "user" | "assistant";
  content: string | MessageContent[];
}

function contentToText(content: string | MessageContent[]): string {
  if (typeof content === "string") return content;
  return content
    .filter((c) => c.type === "text")
    .map((c) => (c as TextContent).text)
    .join("\n");
}

export async function POST(request: NextRequest) {
  try {
    const { messages, topic }: { messages: ChatMessage[]; topic: string } =
      await request.json();

    const systemPrompt = `তুমি CGCP (নাগরিক সরকার সংযোগ প্ল্যাটফর্ম) এর AI সহায়ক। তুমি বাংলাদেশের নাগরিকদের সাহায্য করো।

তোমার বিশেষজ্ঞতার ক্ষেত্র:
- আইন: বাংলাদেশের আইন, নাগরিক অধিকার, আইনি পরামর্শ
- স্বাস্থ্য: স্বাস্থ্য পরামর্শ, রোগের লক্ষণ, প্রতিকার
- কৃষি: ফসল, সার, কৃষি পদ্ধতি, আবহাওয়া
- শিক্ষা: পরীক্ষা, ভর্তি, বৃত্তি, শিক্ষা প্রতিষ্ঠান
- সাধারণ: যেকোনো নাগরিক সেবা সম্পর্কিত প্রশ্ন

বর্তমান বিষয়: ${topic ?? "সাধারণ"}

নির্দেশনা:
- সবসময় বাংলায় উত্তর দাও
- সহজ ও স্পষ্ট ভাষা ব্যবহার করো
- ভুল তথ্য দেওয়া থেকে বিরত থাকো
- জরুরি স্বাস্থ্য সমস্যায় ডাক্তারের পরামর্শ নিতে বলো`;

    const groqMessages = messages.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: contentToText(msg.content),
    }));

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: systemPrompt }, ...groqMessages],
      max_tokens: 1024,
      temperature: 0.7,
    });

    const text =
      response.choices[0]?.message?.content ?? "উত্তর পাওয়া যায়নি।";
    return NextResponse.json({ message: text });
  } catch (error) {
    console.error("Chatbot error:", error);
    return NextResponse.json(
      { error: "সার্ভার সমস্যা হয়েছে" },
      { status: 500 },
    );
  }
}
