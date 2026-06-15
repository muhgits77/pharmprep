
-- Block all deletes on user_streaks (streak data should be immutable)
CREATE POLICY "No one can delete streaks"
ON public.user_streaks
FOR DELETE
USING (false);
