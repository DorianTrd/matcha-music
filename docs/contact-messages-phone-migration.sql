-- Add optional phone field for contact form submissions
ALTER TABLE contact_messages
ADD COLUMN IF NOT EXISTS phone TEXT;
