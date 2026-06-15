-- Create calculation history table
CREATE TABLE public.calc_history (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  calc_type text NOT NULL,
  inputs jsonb NOT NULL DEFAULT '{}',
  result text NOT NULL,
  steps text[] NOT NULL DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.calc_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own calc history" ON public.calc_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own calc history" ON public.calc_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own calc history" ON public.calc_history FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_calc_history_user ON public.calc_history (user_id, created_at DESC);
