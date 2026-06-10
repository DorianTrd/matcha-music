-- ============================================
-- MATCHA MUSIC — Schéma BDD Supabase
-- À coller directement dans l'éditeur SQL Supabase
-- ============================================

-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE : admin_users
-- ============================================
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE : concerts
-- ============================================
CREATE TABLE concerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,       -- Nom du lieu (ex: Restaurant Le Savoyard)
  city TEXT,                    -- Ville (ex: Annecy)
  description TEXT,
  ticket_url TEXT,              -- Lien billetterie si applicable
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE : course_reservations
-- ============================================
CREATE TABLE course_reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  preferred_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE : course_preferences
-- Configuration des jours disponibles pour les réservations de cours
-- ============================================
CREATE TABLE course_preferences (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  available_days TEXT[] NOT NULL DEFAULT ARRAY['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO course_preferences (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- TABLE : newsletter_subscribers
-- ============================================
CREATE TABLE newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE : blog_posts
-- ============================================
CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,                 -- Résumé court pour les cards
  meta_title TEXT,              -- SEO : balise <title>
  meta_description TEXT,        -- SEO : balise <meta description>
  category TEXT,                -- ex: 'concerts', 'cours-guitare', 'actualite'
  published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE : contact_messages
-- ============================================
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- RLS (Row Level Security) — à activer
-- Les tables sont accessibles uniquement via la service_role key (backend)
-- ============================================
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE concerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE course_preferences TO service_role;

CREATE POLICY service_role_all_course_preferences
  ON course_preferences
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policies : accès complet via service_role (backend Node.js uniquement)
-- Le frontend React ne touche JAMAIS Supabase directement

-- ============================================
-- DONNÉES INITIALES : compte admin
-- ⚠️ Remplacer le hash par un vrai bcrypt avant d'insérer
-- Générer avec : node -e "const b=require('bcryptjs');b.hash('votreMotDePasse',10).then(console.log)"
-- ============================================
-- INSERT INTO admin_users (email, password_hash) 
-- VALUES ('mathieu@matcha-music.fr', '$2a$10$VOTRE_HASH_ICI');
