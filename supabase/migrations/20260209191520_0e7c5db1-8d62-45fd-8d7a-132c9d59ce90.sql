
-- Allow users to earn their own badges (client-side awarding)
DROP POLICY "Only server can award badges" ON public.user_badges;

CREATE POLICY "Users can earn own badges"
ON public.user_badges
FOR INSERT
WITH CHECK (auth.uid() = user_id);
