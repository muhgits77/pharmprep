
CREATE TABLE public.user_ai_interactions (
  user_id UUID NOT NULL PRIMARY KEY,
  interaction_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_ai_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own ai interactions"
ON public.user_ai_interactions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "No direct client inserts"
ON public.user_ai_interactions FOR INSERT
WITH CHECK (false);

CREATE POLICY "No direct client updates"
ON public.user_ai_interactions FOR UPDATE
USING (false);

CREATE POLICY "No direct client deletes"
ON public.user_ai_interactions FOR DELETE
USING (false);
