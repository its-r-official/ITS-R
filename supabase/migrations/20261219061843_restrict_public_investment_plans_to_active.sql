DROP POLICY IF EXISTS "Public can read active plans" ON public.investment_plans;

CREATE POLICY "Public can read active plans"
ON public.investment_plans
FOR SELECT
TO anon, authenticated
USING (status = 'active');
