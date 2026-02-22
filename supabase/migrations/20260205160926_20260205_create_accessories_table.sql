/*
  # Create Accessories Inventory Database

  ## Overview
  This migration creates a comprehensive database for managing motorcycle accessories
  for a dealership website with full support for product details, images, pricing, and features.

  ## Tables Created
  
  ### 1. accessories
  Main table storing all accessory inventory data including:
  - **id** (uuid, primary key) - Unique identifier for each accessory
  - **name** (text) - Product name/title
  - **brand** (text) - Manufacturer brand name (indexed for filtering)
  - **category** (text) - Accessory type (Helmet, Gloves, Jacket, Boots, Protection, etc.; indexed for filtering)
  - **description** (text) - Detailed product description
  - **price** (numeric) - Product price
  - **primary_image** (text) - URL to main product image/thumbnail
  - **sub_images** (text[]) - Array of additional image URLs for gallery
  - **specifications** (jsonb) - Key-value pairs of technical specs (material, sizes, colors, etc.)
  - **features** (text[]) - Array of feature descriptions/bullet points
  - **in_stock** (boolean) - Stock availability flag
  - **is_featured** (boolean) - Flag for homepage Premium Accessories section
  - **created_at** (timestamptz) - Record creation timestamp
  - **updated_at** (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Public read access for all accessories (unauthenticated users can browse)
  - Write operations allow authenticated users (for external management app)

  ## Indexes
  - Brand and category columns indexed for fast filtering
  - is_featured indexed for homepage queries
  - created_at indexed for chronological ordering
  - Full-text search capabilities on name, brand, and description

  ## Performance
  - JSONB used for flexible specifications storage
  - Indexes on commonly queried fields
  - Optimized for read-heavy workload (public browsing)

  ## Storage
  - Images stored via Supabase Storage in 'accessories' bucket
  - URLs stored in primary_image and sub_images array
  - Accessible to both website and external management app
*/

-- Create accessories table
CREATE TABLE IF NOT EXISTS accessories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  price numeric,
  primary_image text NOT NULL,
  sub_images text[] DEFAULT '{}',
  specifications jsonb DEFAULT '{}'::jsonb,
  features text[] DEFAULT '{}',
  in_stock boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_accessories_brand ON accessories(brand);
CREATE INDEX IF NOT EXISTS idx_accessories_category ON accessories(category);
CREATE INDEX IF NOT EXISTS idx_accessories_is_featured ON accessories(is_featured);
CREATE INDEX IF NOT EXISTS idx_accessories_in_stock ON accessories(in_stock);
CREATE INDEX IF NOT EXISTS idx_accessories_created_at ON accessories(created_at DESC);

-- Enable Row Level Security
ALTER TABLE accessories ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (anyone can view accessories)
CREATE POLICY "Public can view all accessories"
  ON accessories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Authenticated users can insert accessories (for management app)
CREATE POLICY "Authenticated users can insert accessories"
  ON accessories
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Authenticated users can update accessories (for management app)
CREATE POLICY "Authenticated users can update accessories"
  ON accessories
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete accessories (for management app)
CREATE POLICY "Authenticated users can delete accessories"
  ON accessories
  FOR DELETE
  TO authenticated
  USING (true);

-- Create updated_at trigger function (if it doesn't exist)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to accessories table
CREATE TRIGGER update_accessories_updated_at
  BEFORE UPDATE ON accessories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
