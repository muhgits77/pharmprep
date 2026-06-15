
-- Block direct client inserts on user_badges, only edge functions (service role) can insert
DROP POLICY IF EXISTS "Users can earn own badges" ON public.user_badges;

CREATE POLICY "No direct client inserts"
ON public.user_badges
FOR INSERT
WITH CHECK (false);
