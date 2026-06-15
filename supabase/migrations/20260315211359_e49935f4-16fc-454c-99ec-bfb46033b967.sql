
CREATE TABLE public.flashcards (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category text NOT NULL,
  question text NOT NULL,
  answer text NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read flashcards"
  ON public.flashcards FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert flashcards"
  ON public.flashcards FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "No client updates"
  ON public.flashcards FOR UPDATE
  TO authenticated
  USING (false);

CREATE POLICY "No client deletes"
  ON public.flashcards FOR DELETE
  TO authenticated
  USING (false);
