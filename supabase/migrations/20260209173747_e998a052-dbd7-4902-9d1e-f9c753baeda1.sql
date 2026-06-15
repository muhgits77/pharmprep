
-- Table to track SRS reviews for built-in flashcards (per user, per card ID)
CREATE TABLE public.card_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  card_id INTEGER NOT NULL,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 0,
  next_review DATE DEFAULT CURRENT_DATE,
  last_reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, card_id)
);

ALTER TABLE public.card_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own card reviews"
ON public.card_reviews FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own card reviews"
ON public.card_reviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own card reviews"
ON public.card_reviews FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own card reviews"
ON public.card_reviews FOR DELETE
USING (auth.uid() = user_id);

-- Index for quick lookups
CREATE INDEX idx_card_reviews_user_next ON public.card_reviews(user_id, next_review);
