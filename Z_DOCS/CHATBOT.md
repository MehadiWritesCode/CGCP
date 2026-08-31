# CGCP AI Chatbot

**Citizen Government Connection Platform** — A Bengali-language AI assistant for Bangladeshi citizens, providing guidance on law, health, agriculture, and education.

---

## Overview

The CGCP chatbot helps citizens get clear, accurate answers about civic topics in Bengali. It uses **Retrieval-Augmented Generation (RAG)** for legal queries — meaning it searches a real database of Bangladeshi laws before answering — so legal responses are grounded in actual sources, not hallucinated.

---

## Tech Stack

| Layer             | Technology                        |
| ----------------- | --------------------------------- |
| Frontend          | Next.js (App Router)              |
| AI Model          | Groq — `openai/gpt-oss-120b`      |
| Vector Search     | Supabase (`pgvector`)             |
| Embedding Service | Custom HTTP service (self-hosted) |
| Language          | Bengali (`bn-BD`)                 |

---

## Project Structure

> ⚠️ Updated — the structure below reflects the actual files in the repo. The previous version of this doc referenced `actions/chat.ts` and `components/chatbot/ChatInterface.tsx`, which don't exist under those paths; corrected here.

```
app/
└── chatbot/
    ├── page.tsx               # Chatbot page entry point
    └── actions.ts             # Server action: sendChatMessage() (+ getEmbedding, retrieveLawContext)

app/api/tts/route.ts           # Text-to-speech proxy used for voice output (see "Voice Support" below)

components/chatbot/
    ├── InputBar.tsx            # Message input + voice-input (SpeechRecognition) button
    └── MessageList.tsx         # Renders messages + voice-output (calls /api/tts) playback controls

lib/
└── supabase/
    └── client.ts               # Supabase client setup
```

---

## Voice Support

The README lists "Voice support for uneducated/illiterate users (Web Speech API)" as a chatbot feature. In practice this is two independent, differently-implemented pieces — worth knowing since they don't share code:

- **Voice input** (`components/chatbot/InputBar.tsx`) — uses the browser's native `SpeechRecognition` (or `webkitSpeechRecognition`) API directly, client-side only, no server round-trip. This *is* the Web Speech API the README refers to.
- **Voice output** (`components/chatbot/MessageList.tsx`) — does **not** use the Web Speech API's `speechSynthesis`. Instead it hits `GET /api/tts?text=...`, a server route (`app/api/tts/route.ts`) that proxies to Google Translate's undocumented TTS endpoint (`translate.google.com/translate_tts`) with `tl=bn` (Bengali) and streams back an MP3, cached for 1 hour via `Cache-Control`. Message text is chunked before being sent to this route (see the `chunks[idx]` usage) — likely to stay under a URL-length or per-request text limit that endpoint imposes. There's also a "silent" priming call (`/api/tts?text=.`) fired early, likely a workaround for browsers that block the first `Audio.play()` call without prior user-gesture-triggered audio activity.

**Things worth knowing:**
- This TTS route depends on an **unofficial, undocumented Google endpoint** — it can rate-limit, break, or get blocked without notice since it isn't a supported public API. There's no fallback to the browser's own `speechSynthesis` if it fails.
- No API key or auth is required to call `/api/tts` — it's open to anyone hitting the route directly, not just from within the chatbot UI, which means it could be used as a free, unauthenticated TTS proxy by anyone who finds the endpoint.

---

## How It Works

### 1. User sends a message

The `ChatInterface` component collects the conversation history and the active topic, then calls the `sendChatMessage` server action.

### 2. Legal RAG (Retrieval-Augmented Generation)

If the topic is **"আইন" (Law)** or the message contains legal keywords (like আইন, ধারা, অধিকার, মামলা, শাস্তি), the system:

1. Generates a **vector embedding** of the user's query by calling the embedding service.
2. Runs a **semantic similarity search** in Supabase using the `match_laws` RPC function.
3. Retrieves the top 5 most relevant law chunks (threshold: 0.5 similarity).
4. Injects those law excerpts into the system prompt with source citations.

This ensures legal answers reference real Bangladeshi laws, not AI guesses.

### 3. AI Response

The full conversation history + system prompt is sent to **Groq's LLaMA 3.3 70B** model. The system prompt instructs the model to:

- Always respond in Bengali
- Use simple, clear language
- Cite law sections only from the retrieved context
- Recommend doctors for urgent health issues

---

## Environment Variables

Create a `.env.local` file with these values:

```env
GROQ_API_KEY=your_groq_api_key
EMBEDDING_SERVICE_URL=http://your-embedding-service-url
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

| Variable                        | Description                                                         |
| ------------------------------- | ------------------------------------------------------------------- |
| `GROQ_API_KEY`                  | API key from [console.groq.com](https://console.groq.com)           |
| `EMBEDDING_SERVICE_URL`         | Base URL of your embedding microservice (must expose `POST /embed`) |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your Supabase project URL                                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key                                  |

---

## Supabase Setup

### Required: `match_laws` RPC function

This PostgreSQL function performs vector similarity search. Run this in your Supabase SQL editor:

```sql
create or replace function match_laws(
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  title text,
  content text,
  similarity float
)
language sql stable
as $$
  select
    title,
    content,
    1 - (embedding <=> query_embedding) as similarity
  from laws
  where 1 - (embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;
```

> Adjust `vector(768)` to match your embedding model's output dimensions.

### Required: `laws` table

```sql
create table laws (
  id bigserial primary key,
  title text not null,
  content text not null,
  embedding vector(768)
);
```

---

## Embedding Service

The embedding service is a separate HTTP microservice. It must expose:

```
POST /embed
Content-Type: application/json

{ "text": "your query here" }
```

Response:

```json
{ "embedding": [0.123, 0.456, ...] }
```

The service has a **60-second timeout**. If it fails, the chatbot gracefully falls back to answering without law context.

---

## Supported Topics

The chatbot handles these civic topic areas:

| Topic (Bengali) | Topic (English)        |
| --------------- | ---------------------- |
| আইন             | Law & Legal Rights     |
| স্বাস্থ্য       | Health & Medical       |
| কৃষি            | Agriculture & Farming  |
| শিক্ষা          | Education & Admissions |
| সাধারণ          | General Civic Services |

The active topic is passed from the UI and used to decide whether to trigger RAG.

---

## Running Locally

```bash
# Install dependencies
npm install

# Add environment variables
cp .env.example .env.local
# Fill in your keys in .env.local

# Start dev server
npm run dev
```

Navigate to `http://localhost:3000/chatbot`.

---

## Key Design Decisions

**Why Groq?** Ultra-low latency inference, which matters for a conversational chatbot in Bengali where users expect fast responses.

**Why RAG for law only?** Legal information requires accuracy and citation. General health/agriculture topics use the model's training knowledge since hallucination risk is lower and real-time retrieval adds latency.

**Why Bengali-only responses?** The platform targets Bangladeshi citizens, many of whom are more comfortable in Bengali than English. The system prompt enforces this strictly.

---

## Limitations

- Legal RAG only triggers for the "আইন" topic or law-related keywords — other topics don't use retrieval.
- The embedding service is a single point of failure; if it's down, law context is silently skipped.
- No streaming support currently — the full response is returned at once.
