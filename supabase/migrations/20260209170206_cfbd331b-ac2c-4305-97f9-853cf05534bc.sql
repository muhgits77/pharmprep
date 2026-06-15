
-- Explicitly deny all deletes on user_badges (badges are permanent)
CREATE POLICY "No one can delete badges"
ON public.user_badges
FOR DELETE
USING (false);
