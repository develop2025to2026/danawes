# Learn with Manusha — Commerce LMS

A production-oriented Learning Management System for **Commerce with Manusha** ( Sri Lanka O/L Commerce ).
Built with:

- **React 18 + TypeScript + Vite** (strict TypeScript)
- **Tailwind CSS** design system (white / light-cyan, refined blue accents)
- **Supabase** — PostgreSQL, Auth, Row Level Security, Storage
- **Lucide** icons, no other UI dependencies
- **Vercel-ready** static deployment

## Feature map

| Area | Where |
| --- | --- |
| Public website (Home, About, Courses, Course detail, Contact, Legal) | `src/pages/public` |
| Student registration + phone login | `src/pages/public/Register.tsx`, `Login.tsx` |
| Student portal (overview, courses, payments, lessons, live, assignments, notifications, profile, help) | `src/pages/student` |
| Admin dashboard (students, registrations, courses, enrollments, payments, lessons, live, assignments, submissions, announcements, reports, settings, audit) | `src/pages/admin` |
| Database schema, triggers, access rules | `supabase/migrations/0001_schema.sql` |
| Row Level Security policies | `supabase/migrations/0002_rls.sql` |
| Storage buckets + policies | `supabase/migrations/0003_storage.sql` |
| Default settings + first-admin guide | `supabase/migrations/0004_seed_settings.sql` |
| Security hardening (insert guards, paid-month write gating, storage path/type checks) | `supabase/migrations/0005_security_hardening.sql` |
| Question Papers & Tutes (Google Drive links only, payment-gated RLS) | `supabase/migrations/0006_papers_and_tutes.sql` |
| Bank-payment workflow: student WhatsApp receipts, admin `review_payment` + auto-enrollment, minimum grants, current-month papers/tutes rule | `supabase/migrations/0007_payment_workflow.sql` |
| Security QA checklist | `supabase/qa/SECURITY_TESTS.sql` |
| Payment entitlement test matrix (live DB) | `supabase/qa/PAYMENT_ENTITLEMENT_TESTS.sql` |

## Security model (summary)

1. **Only the publishable (anon) key** is used in the browser (`VITE_SUPABASE_PUBLISHABLE_KEY`). The service-role key is never in frontend code.
2. **RLS on every table.** Students can only ever read/write their own rows.
3. **Roles live in `public.profiles`** and are verified by the security-definer function `public.is_admin()` — never trusted from the browser.
4. **Payment integrity** is enforced by triggers: amount is copied from the course fee server-side, students can never set an approved status, reviewer identity/time is stamped by the database on status change, and a rejection requires a reason.
5. **Content gating** is a single source of truth: `public.can_access_course_content(user, course, billing_period)` requires approved account + active enrollment + **approved payment for that exact course and billing month**. Lessons/assignments/live classes use it in their SELECT policies — and migration 0005 applies the same rule to assignment submission writes, so an enrolled-but-unpaid student cannot POST a paper for an unauthorized month.
6. **Insert guards**: client INSERTs can never set approval state. `students` rows created by a client are forced to `pending` with review fields cleared (`guard_student_insert`); payment amounts are overwritten with the course fee server-side; enrollment requests require an active course.
7. **Meeting links** are stored in a separate table (`live_class_links`) with no student-facing policies. Students receive the link only through `get_live_join_link()`, which re-checks payment and the access window at request time.
8. **Submissions** live in a private storage bucket; folder names are tied to `auth.uid()` and uploads are restricted to PDF/PNG/JPEG under the `<user_id>/<assignment_id>/<file>` convention. Students can only read via 2-minute signed URLs of their own files (admins all).
9. **Audit logs** are written by database triggers with `security definer` and are read-only for admins.

## Quick start

```bash
npm install
cp .env.example .env        # then fill in your Supabase values
npm run dev                 # http://localhost:5173
npm test                    # billing-timezone unit tests (vitest)
```

Run the seven SQL migrations in your Supabase project (see full guide below), then:

- Students log in at **/login with their phone number + password**; register at **/register**; new accounts are **pending** until the admin approves them under *Admin → Registration Requests*.
- The first admin is created with one SQL statement (see *First-admin bootstrap*).

## Supabase setup

1. Create a project at <https://supabase.com> (free tier is fine).
2. Open **SQL editor** and run each file, in order:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_storage.sql`
   - `supabase/migrations/0004_seed_settings.sql`
   - `supabase/migrations/0005_security_hardening.sql`
   - `supabase/migrations/0006_papers_and_tutes.sql`
   - `supabase/migrations/0007_payment_workflow.sql`
3. **Authentication → Providers → Email**: turn **OFF “Confirm email”** so students get a session immediately after signup (phone-number + password sign-in does not use real mailboxes).
4. Get **Settings → API** values into `.env`:
   - Project URL → `VITE_SUPABASE_URL`
   - `anon` / `publishable` public key → `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Done. Do **not** use the service_role key anywhere in this app.

### Student login identity design (no paid SMS)

Students sign in with their phone number. We deterministically map a normalized
number to a standard Supabase Auth email identity:

```
0771234567  →  +94771234567  →  94771234567@phone.identity.manusha.lms
```

- `auth.users` keeps the hashed password (Supabase-managed, never plaintext).
- The real phone, school, address and O/L year live in `public.students`.
- A `security definer` trigger (`handle_new_user`) creates `profiles` + `students` rows from signup metadata, so account creation is atomic and server-side.
- No SMS provider, OTP or paid API is required. If you later want real email addresses or true phone OTP auth, only `src/lib/identity.ts` and the signup call need to change.

### First-admin bootstrap (1 secret step)

Admin registration is **not** public. After deploying the migrations:

```sql
-- Supabase SQL editor — replace with YOUR email address
update public.profiles
   set role = 'admin'
 where id = (select id from auth.users where email = 'YOUR_EMAIL@example.com');
```

1. Create your account first (invite yourself in **Authentication → Users**, or register once through the app).
2. Run the SQL above.
3. Log in at `/admin-login` on the site with that email + password.
4. Go to **Admin → Settings** and set the payment deadline, bank instructions and WhatsApp number.
 Then create your courses.

Never leave the placeholder email in place. Consider rotating the publishable key if a placeholder was ever used.

## Payments workflow

- Each course has a monthly fee. Students transfer externally and send receipts via **WhatsApp** (the configured number).
- Student “marks the payment as sent” → a `pending` payments row is created with the fee copied server-side.
- Admin verifies the transfer independently → **Approve** (or **Reject** with a required reason).
- Unique constraint: one actionable record per student+course+billing month; rejected records can be corrected and re-sent.
- Billing time zone is fixed to **Asia/Colombo**; the deadline day (default 7) is configurable in Settings.
- Approved revenue reports count only `status = 'approved'` rows — no double counting.

## Local commands

```bash
npm run typecheck   # strict TypeScript check
npm run build       # typecheck + production build (dist/)
npm run preview     # serve the production build
npm run dev         # dev server
```

## Deploy to Vercel

1. Push this folder to GitHub (git is not installed on this PC — install it or upload via web UI).
2. On <https://vercel.com> → **Add New Project** → import the repo (framework auto-detects **Vite**).
3. Environment variables (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy. Add your Vercel domain to **Authentication → URL Configuration → Redirect URLs** in Supabase.
5. Never deploy with placeholder env values.

## What is verified vs. pending

Verified on this machine (see `docs/TESTING.md`):

- `tsc --noEmit` passes (strict).
- Production build succeeds (≈155 KB gzipped JS).
- App boots, all public routes render without console errors, unauthenticated `/student` and `/admin` redirect correctly, registration validation behaves and surfaces a real configuration error instead of faking success.

Pending **your** Supabase credentials (blocked tests):

- All database-side checks (`supabase/qa/SECURITY_TESTS.sql`): RLS isolation, payment triggers, month-gating, storage policies, RPC authorization.
- Real registration/login, payment approval flow, live-join window behavior.

## Known limitations (implementation choices, not hidden)

- Unlisted YouTube videos are embeddable but **not** fully private hosting once a link leaks; treat them as such. For stronger protection use private-hosted video later — the gating model already limits URL reads to authorized students.
- Meeting links for authorized students are row-visible server-side, but the Join button always re-validates the access window via `get_live_join_link()`; a technically-savvy authorized student could craft a fetch outside the window — mitigate by rotating meeting links (recommended practice for Zoom/Meet anyway).
- Payments are manual/verified by the teacher by design (no gateway). The app does not pretend to verify bank transfers.
- Git and Node-compatible desktop git are not installed on this machine; version-control setup is documented instead of executed.
