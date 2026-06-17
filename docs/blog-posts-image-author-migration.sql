-- Add featured image and author name fields to blog_posts
ALTER TABLE blog_posts
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS author_name TEXT;
