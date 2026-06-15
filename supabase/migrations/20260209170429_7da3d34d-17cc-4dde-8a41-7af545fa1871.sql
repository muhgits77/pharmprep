
-- Remove the existing permissive INSERT policy
DROP POLICY IF EXISTS "Users can insert own badges" ON public.user_badges;

-- Create a restrictive policy that blocks all client-side inserts
-- Badges should only be awarded via server-side (service_role) logic
CREATE POLICY "Only server can award badges"
ON public.user_badges
FOR INSERT
WITH CHECK (false);
