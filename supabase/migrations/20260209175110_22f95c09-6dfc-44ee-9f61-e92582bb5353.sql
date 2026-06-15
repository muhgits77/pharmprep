-- Add reminder fields to calendar_events
ALTER TABLE public.calendar_events 
ADD COLUMN IF NOT EXISTS reminder_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS reminder_time text DEFAULT '19:00',
ADD COLUMN IF NOT EXISTS recurrence text DEFAULT 'none';
