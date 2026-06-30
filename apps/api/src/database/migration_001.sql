-- Add missing columns to the products table that the application needs
-- These columns bridge between the original schema design and the frontend data model

-- category_slug: stores the category slug string for easy lookup without joins
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_slug VARCHAR(100) DEFAULT '';

-- rating: average product rating (displayed on frontend)
ALTER TABLE products ADD COLUMN IF NOT EXISTS rating DECIMAL(3,1) DEFAULT 5.0;

-- reviews: review count (displayed on frontend)
ALTER TABLE products ADD COLUMN IF NOT EXISTS reviews INT DEFAULT 0;

-- tag: product tags like 'Eggless', 'New', 'Bestseller' etc.
ALTER TABLE products ADD COLUMN IF NOT EXISTS tag VARCHAR(100) DEFAULT '';

-- Also add a cms_content table if it doesn't exist
CREATE TABLE IF NOT EXISTS cms_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page VARCHAR(100) UNIQUE NOT NULL,
  content JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
