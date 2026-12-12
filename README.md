# Learning_HUB — Multi-Language School Learning Hub (Basic to Pro)

A vibrant, full-stack, kid-friendly school learning application for **Hindi (Primary Focus)**, **Kannada**, **Sanskrit**, **Malayalam**, and **English** with:
- Structured school progression (Varnamala → Matra → Barakhadi/Kagunita → Ottakshara/Chillaksharam → 2/3/4-Letter Words → Sentences & Shlokas)
- Mandatory side-by-side **Native Script + English Pronunciation & Meaning** flashcards
- **Split-Screen Learning Workspace** with a local client-side **Webcam + Animated Robot Buddy Focus Monitor** (`getUserMedia` + MediaPipe `FaceDetector`)
- **Listen** (Web Speech TTS) and **Tap to Speak** (Web Speech Recognition) star practice
- **Multi-User Student Accounts** (unique `User ID`, `Student Code`, `username`, and `bcrypt`-hashed passwords)
- **Sequential Topic Unlocks, Auto-Graded Mock Tests, and Student Dashboard**

---

## 1. Local Development Setup (SQLite)

```bash
npm install
npm run db:setup
npm run dev
```

Open `http://localhost:3000` in your browser.
- **Primary Student Account:** Username `sri nithya` / Password `sri@123` (or create any number of new student accounts via **Sign Up Free**, and change passwords anytime from the Student Dashboard).

---

## 2. Production Deployment (Free Live Public HTTPS Link)

This app runs locally with **SQLite** (`prisma/schema.prisma`) and switches cleanly to **PostgreSQL** (`prisma/schema.postgres.prisma`) for live hosting via `npm run build:prod`.

### Recommended Free Stack: Vercel + Neon (or Supabase) PostgreSQL
1. **Create a free PostgreSQL database** on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy your `DATABASE_URL` connection string (`postgresql://...`).
2. **Push this project to GitHub** (note: `.env` and `prisma/dev.db` are safely ignored by `.gitignore`).
3. **Import the GitHub repo into [Vercel](https://vercel.com)**:
   - Vercel automatically reads `vercel.json` (`buildCommand: "npm run build:prod"`).
   - Add two Environment Variables in Vercel Project Settings:
     - `DATABASE_URL` = your PostgreSQL connection string
     - `AUTH_SECRET` = a long random secret string (32+ characters)
4. **Initialize and seed the live PostgreSQL database** (run once from your terminal with your production `DATABASE_URL` in `.env` or shell):
   ```bash
   npm run db:postgres:push
   ```
5. **Redeploy / Visit your live HTTPS URL** (e.g. `https://learning-hub.vercel.app`) and share it directly with your neighbor and other families!

> **Alternative (Render):** Create a free Render PostgreSQL database + Render Web Service with Build Command `npm install && npm run build:prod` and Start Command `npm start`, setting `DATABASE_URL` and `AUTH_SECRET`.

---

## 3. How to Add More Video Links, Varnamala/Barakhadi Lessons, or Mock Questions

All curriculum lives in the SQL database and is managed cleanly via `prisma/seed.ts` (or Prisma Studio via `npx prisma studio`):

1. **Add or update a video link:**
   Open `prisma/seed.ts`, find the topic in `CURRICULUM`, and replace `videoUrl` with any embeddable YouTube URL (`https://www.youtube.com/embed/VIDEO_ID`).
2. **Add new Varnamala, Barakhadi, or Word flashcards:**
   Add an entry to that topic's `flashcards` array with `itemType` (`"LETTER"`, `"MATRA"`, `"BARAKHADI_ROW"`, `"WORD"`, `"SENTENCE"`, or `"SHLOKA"`), `nativeText`, `transliteration`, and `englishMeaning`.
   - For `"BARAKHADI_ROW"`, separate the 12/14 syllables with commas in `nativeText` and `transliteration` so the interactive grid renders automatically.
3. **Add new Mock Test questions:**
   Add items to the topic's `questions` array (`questionType`: `"MCQ"`, `"MATCH_ENGLISH"`, or `"FILL_BLANK"`).
4. **Apply updates to the SQL database:**
   ```bash
   npm run db:seed
   ```
