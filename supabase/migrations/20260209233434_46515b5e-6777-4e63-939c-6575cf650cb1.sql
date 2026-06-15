
CREATE OR REPLACE FUNCTION public.increment_ai_interaction(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: cannot increment counter for other users';
  END IF;

  INSERT INTO public.user_ai_interactions (user_id, interaction_count)
  VALUES (p_user_id, 1)
  ON CONFLICT (user_id)
  DO UPDATE SET interaction_count = user_ai_interactions.interaction_count + 1;
END;
$$;
