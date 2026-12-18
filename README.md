# Eligible Basis — reconstructed source (v1)

This is a fresh Next.js source project reconstructed from the available Vercel project metadata, the existing Supabase schema/functions, and the project decisions already recorded in the ChatGPT project. It is **not** a recovered copy of the original source repository.

## Included
- Mobile-first public landing page and plan overview.
- Username/password registration and login (no email or phone field).
- HttpOnly session cookie; session token is not stored in browser localStorage.
- Member dashboard using the existing `validate_member_session` and `get_my_investment_summary` RPCs.
- Existing plan values: Rs. 500 / 1,000 / 5,000 / 10,000; 7-day reference cycle.
- Saved payment QR and Till ID 981627076 shown for reference, with a clear notice that real payments are disabled.
- No real deposit, investment activation, guaranteed-return, profit payout, or withdrawal functionality.

## Important status
The existing Supabase database is active and has the `eligible-basis` project. Its current plan rows are `display_only`; payment channel `accepts_real_payments=false`; the current deposit/investment/withdrawal RPCs are demo-only. This code intentionally keeps the same safe demo posture.

The 15% database field is treated as a proposed allocation rate from **actual net business profit**, not as a fixed or guaranteed user return. Do not advertise guaranteed returns. Obtain Pakistan-specific legal/regulatory review before offering any investment product or accepting public funds.

## Setup
1. Install Node.js 20+ (Node 22 LTS recommended).
2. Extract this ZIP and open the project folder.
3. Copy `.env.example` to `.env.local`.
4. In Supabase Dashboard → Project Settings → API, copy the Project URL and the publishable/anon key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The app also supports the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` variable. Never use a service-role/secret key in the browser or commit it.
5. Run:
   ```bash
   npm install
   npm run dev
   ```
6. Open `http://localhost:3000`.

## Supabase requirements
The app expects the existing `eligible-basis` Supabase project and these RPCs:
- `register_member`
- `login_member`
- `logout_member`
- `validate_member_session`
- `get_my_investment_summary`

The code does not alter your database. Existing tables and policies should receive a separate security review before any public production launch, especially `SECURITY DEFINER` function grants and the admin authorization model.

## Deploying
Do not deploy over the existing production site until the preview has been reviewed and Seengar Ali approves the release. Once the source is in a GitHub repository, link that repository to the existing Vercel project and deploy a preview first.

## Current limitations
- This is a clean reconstruction, not byte-for-byte original source recovery.
- There is no admin dashboard yet.
- There is no real payment gateway or bank/JazzCash transaction verification.
- Password recovery UI is not yet implemented; the database registration RPC returns a one-time recovery code.
- The payment QR image is included as a visual reference only.
