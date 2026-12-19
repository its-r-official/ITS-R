# Eligible Basis — member platform

This Next.js application provides the Eligible Basis public plan overview and member portal.

## Features
- Mobile-first public landing page with active plans loaded from Supabase.
- Username/password registration and login.
- HttpOnly member session cookie.
- Member dashboard with account summary and recent activity.
- Payment channel details retrieved through the get_payment_channels RPC.
- Deposit request form backed by the authenticated submit_deposit_request RPC.
- Payment QR asset at /images/payment-qr.svg.
- Manual review workflow for submitted payment references.

## Environment variables
Set these in your deployment environment:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Use only the public publishable key in this application. Never add a service-role key or secret key to browser code, repository files, or client-visible environment variables.

## Local development
1. Use Node.js 20 or later (Node.js 22 LTS recommended).
2. Copy .env.example to .env.local and enter the two public Supabase settings.
3. Run npm install.
4. Run npm run dev and open http://localhost:3000.

## Database requirements
The app expects the existing Supabase project and these RPCs:
- register_member
- login_member
- logout_member
- validate_member_session
- get_my_investment_summary
- get_payment_channels
- submit_deposit_request

The migration under supabase/migrations records the public plan-read policy already applied to the database. It restricts public plan reads to rows whose status is active.

## Financial notice
Returns are not guaranteed. A deposit request is not an investment activation. Requests require manual payment verification before account status changes. Do not promise fixed or guaranteed returns. Any financial product requires appropriate Pakistan-specific legal, regulatory, operational and payment checks before launch.

The 15% database field represents a proposed allocation from actual net business profit; it is not a fixed or guaranteed user return.

## Deployment
Create and review a Preview deployment before promoting any release to Production. Production changes require approval from Seengar Ali.

## Current scope
- Public plans, member authentication, payment channel display, deposit requests, and account activity are included.
- Admin page, withdrawal processing, and profit distribution are not part of this milestone.
- No deposit or payment transaction was submitted as part of source-code verification.
- Payment requests are stored only after a signed-in member submits the form and the database RPC accepts it.
