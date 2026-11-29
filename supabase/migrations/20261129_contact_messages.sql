-- Migration: Create contact_messages table for /kontakti and Admin Inbox persistence on Vercel
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id TEXT PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  sender_phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  property_id TEXT,
  property_title TEXT,
  recipient_email TEXT DEFAULT 'pronaxestate@outlook.com',
  email_delivery_status TEXT DEFAULT 'simulated',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access contact_messages" ON public.contact_messages;
CREATE POLICY "Service role full access contact_messages"
  ON public.contact_messages
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON public.contact_messages (created_at DESC);
