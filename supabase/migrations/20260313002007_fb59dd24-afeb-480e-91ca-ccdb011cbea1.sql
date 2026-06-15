
CREATE TABLE public.ptce_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_area text NOT NULL,
  question_text text NOT NULL,
  options jsonb NOT NULL,
  correct_answer text NOT NULL,
  explanation text NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium',
  textbook_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ptce_questions ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read questions
CREATE POLICY "Authenticated users can read questions"
  ON public.ptce_questions FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert (admin page is auth-gated)
CREATE POLICY "Authenticated users can insert questions"
  ON public.ptce_questions FOR INSERT TO authenticated WITH CHECK (true);

-- No updates or deletes from client
CREATE POLICY "No client updates"
  ON public.ptce_questions FOR UPDATE TO authenticated USING (false);

CREATE POLICY "No client deletes"
  ON public.ptce_questions FOR DELETE TO authenticated USING (false);
