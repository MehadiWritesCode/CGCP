# CGCP — Citizen-Government Connect Platform

A production-ready intelligent platform bridging citizens and government authorities in Bangladesh. Built with Next.js 15, Supabase, and AI-powered services.

---

## 🌐 Live Demo

**[cgcp-bd.vercel.app](https://cgcp-bd.vercel.app)**

---

## 📌 Project Overview

CGCP enables citizens to report local issues directly to authorities with full transparency. Every report is AI-verified, publicly tracked, and resolved through a structured workflow — turning governance into a data-driven, citizen-focused system.

---

## ✨ Key Features

### 👤 Citizen

- Register & login with Email or Google OAuth
- Complete profile with NID verification
- Submit reports with photo/video evidence
- AI verification via Google Gemini (image authenticity check)
- Real-time report status tracking
- Upvote community reports
- Anonymous reporting option
- Emergency report flagging

### 🗺️ Map & Location

- Interactive map powered by **Leaflet.js**
- View nearby reports on map
- Safe route suggestion
- Geolocation-based report submission
- Hospital & emergency service locator

### 🤖 AI Chatbot

- **Voice support** for uneducated/illiterate users (Web Speech API)
- Topics: National Laws, Health, Farming, Education
- Powered by **Groq AI** (fast inference)
- Law data from **minlaw.gov.bd** stored in Supabase via **pgvector** (RAG)
- Context-aware multi-turn conversations

### 🏛️ Authority Dashboard

- Role-based access: Admin, Police, Urban Local, Fire Service, Health, Education
- Assign reports to departments
- Update report status with notes
- Analytics & resolution rate tracking
- Department-wise performance metrics

### 📊 Public Transparency

- Live stats: total reports, resolution rate, active issues
- Category-wise breakdown
- District-wise heatmap
- No login required to view public stats

### 🔔 Notifications

- Real-time notifications on report updates
- Status change alerts

### 📋 Additional Tools

- Complaint submission against departments
- Crime rate analysis by area
- Exam result checker
- Hospital finder with emergency contacts

---

## 🛠️ Tech Stack

| Layer           | Technology                           |
| --------------- | ------------------------------------ |
| Frontend        | Next.js 15 (App Router), TypeScript  |
| Styling         | Tailwind CSS, shadcn/ui              |
| Auth            | Supabase Auth (Email + Google OAuth) |
| Database        | Supabase (PostgreSQL + pgvector)     |
| AI Image Verify | Google Gemini API                    |
| AI Chatbot      | Groq AI (llama3)                     |
| Vector Search   | pgvector + Supabase                  |
| Maps            | Leaflet.js + React-Leaflet           |
| Rate Limiting   | Upstash Redis (sliding window)       |
| Forms           | React Hook Form + Zod                |
| Notifications   | Sonner                               |
| Deployment      | Vercel                               |

---

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Google Cloud Console account (OAuth + Gemini)
- Groq API account
- Upstash Redis account
- Vercel account (for deployment)

### Installation

```bash
git clone https://github.com/yourusername/cgcp.git
cd cgcp
npm install
```

### Environment Variables

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Groq AI
GROQ_API_KEY=your_groq_api_key

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key

# Upstash Redis
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔐 Authentication Flow

---

## 🤖 AI Features

### Image Verification (Google Gemini)

- Checks if uploaded image matches the reported category
- Returns confidence score
- Flags suspicious or irrelevant media

### Law Chatbot (Groq + pgvector RAG)

- Laws scraped from minlaw.gov.bd
- Stored as vector embeddings in Supabase
- Groq llama3 generates answers with legal context
- Voice input/output for accessibility

---

## 📦 Key Packages

```json
{
  "next": "^15.0.0",
  "typescript": "^5.0.0",
  "@supabase/ssr": "latest",
  "@supabase/supabase-js": "latest",
  "react-hook-form": "latest",
  "@hookform/resolvers": "latest",
  "zod": "latest",
  "leaflet": "latest",
  "react-leaflet": "latest",
  "groq-sdk": "latest",
  "@google/generative-ai": "latest",
  "@upstash/ratelimit": "latest",
  "@upstash/redis": "latest",
  "sonner": "latest",
  "lucide-react": "latest",
  "tailwindcss": "latest"
}
```

---

## 👥 User Roles

| Role           | Access                                     |
| -------------- | ------------------------------------------ |
| `citizen`      | Submit reports, view own reports, chatbot  |
| `admin`        | Full access, manage all reports & users    |
| `police`       | View & update crime-related reports        |
| `urban_local`  | View & update urban infrastructure reports |
| `fire_service` | View & update emergency reports            |
| `health`       | View & update health-related reports       |
| `education`    | View & update education-related reports    |

---

## 📊 Report Lifecycle

---

## 🌍 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Deploy

### Post-Deploy Checklist

- [ ] Update `NEXT_PUBLIC_SITE_URL` in Vercel env
- [ ] Add production URL to Supabase redirect URLs
- [ ] Add production URL to Google OAuth authorized origins
- [ ] Add `/auth/callback` to Google OAuth redirect URIs

---

## 🔒 Security

- Server-side validation with Zod on all actions
- Rate limiting via Upstash (5 attempts / 15 min on login)
- RLS policies on all Supabase tables
- No sensitive data exposed to client
- Credential enumeration protection on auth endpoints
- NID overwrite prevention

---

## 📄 License

This project is licensed under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.en.html).
You are free to use, modify, and distribute this software under the terms of the GPLv3.

---

## 👨‍💻 Developer

**Md. Mehadi Hasan**
📧 [mehadi.hasan.engr@gmail.com](mailto:mehadi.hasan.engr@gmail.com)

---

_Made with ❤️ by Md. Mehadi Hasan for a better Bangladesh 🇧🇩_
