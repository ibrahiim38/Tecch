# TechRoot

TechRoot is a free online computer-skills learning platform built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Local setup

1. Install Node.js 20 or later.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase Project URL and anon/publishable key to `.env.local`.
5. In Supabase Dashboard → SQL Editor, run `supabase/migrations/001_techroot_complete_schema.sql` once. This creates the database, RLS policies, RPC functions, 12 courses and four module shells per course.
6. To create the initial Super Admin, add `SUPABASE_SERVICE_ROLE_KEY`, `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` to `.env.local`, then run `node scripts/seed-super-admin.mjs` once. Remove the initial admin password from `.env.local` after setup.
7. Run `npm run dev` and open `http://localhost:3000`.

## Learning system

Students enrol in a published course. Module 1 is unlocked automatically. The next module unlocks only after required published activities are complete and the module quiz is passed. Quiz scoring and progress completion are calculated in PostgreSQL functions, not trusted to browser code. The initial course/module records are shells; the Super Admin must add real learning content and quiz questions before a module can be completed.

## Admin portal

The Admin Portal is available at `/admin` after the seeded Super Admin signs in at `/admin/login`. It supports course creation/publishing, lesson and exercise management, quiz setup and question creation, student activation/deactivation, support request tracking, chatbot log review and announcements.

## AI assistant and email

The TechRoot Assistant is restricted to TechRoot platform questions. To enable generated answers, configure `AI_PROVIDER`, `AI_API_KEY`, and optionally `AI_BASE_URL` and `AI_MODEL`. Without an AI provider, the assistant returns a clear configuration message and students can still submit a support request. Email delivery requires a configured Resend sender. The Admin Portal can send messages to selected or all active students, and support responses can be emailed to the student when Resend is configured.

## Deployment

Deploy the project to Vercel, add the same environment variables in Vercel Project Settings, and ensure the Supabase migration and Super Admin seed have been completed. Set the Supabase Auth Site URL and redirect URLs to your production domain. Keep all server-only keys private.

## Security notes

- Never commit `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `AI_API_KEY` in client-side code.
- Students cannot write their own quiz attempts, lesson completion records or module unlock records directly.
- Configure Supabase email verification and password reset redirect URLs before production.
