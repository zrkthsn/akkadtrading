/*
  # Create Accessories Inventory Database

  ## Overview
  This migration creates a comprehensive database for managing motorcycle accessories
  inventory for the dealership website with full support for product details and images.

  ## Tables Created
  
  ### 1. accessories
  Main table storing all motorcycle accessories data including:
  - **id** (uuid, primary key) - Unique identifier for each accessory
  - **name** (text) - Product name
  - **brand** (text) - Manufacturer brand name (indexed for filtering)
  - **category** (text) - Product category (indexed for filtering)
    Categories: Helmets, Jackets, Gloves, Boots, Riding Gear, Luggage & Storage, Others
  - **description** (text) - Detailed product description
  - **price** (numeric) - Product price (optional, can be null for "Contact for Price")
  - **primary_image** (text) - URL to main product image
  - **sub_images** (jsonb) - Array of additional image URLs
  - **specifications** (jsonb) - Key-value pairs of specs (size, color, material, etc.)
  - **features** (jsonb) - Array of feature descriptions
  - **in_stock** (boolean) - Stock availability flag
  - **is_featured** (boolean) - Flag for featured items
  - **created_at** (timestamptz) - Record creation timestamp
  - **updated_at** (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled
  - Public read access for all accessories (unauthenticated users can browse)
  - Write operations require authentication (for admin panel)

  ## Indexes
  - Brand and category columns indexed for fast filtering
  - Created_at indexed for chronological ordering

  ## Performance
  - JSONB used for flexible specifications and features storage
  - Indexes on commonly queried fields
  - Optimized for read-heavy workload (public browsing)
*/

-- Create accessories table
CREATE TABLE IF NOT EXISTS accessories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  price numeric(10, 2) DEFAULT NULL,
  primary_image text NOT NULL,
  sub_images jsonb DEFAULT '[]'::jsonb,
  specifications jsonb DEFAULT '{}'::jsonb,
  features jsonb DEFAULT '[]'::jsonb,
  in_stock boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_accessories_brand ON accessories(brand);
CREATE INDEX IF NOT EXISTS idx_accessories_category ON accessories(category);
CREATE INDEX IF NOT EXISTS idx_accessories_in_stock ON accessories(in_stock);
CREATE INDEX IF NOT EXISTS idx_accessories_is_featured ON accessories(is_featured);
CREATE INDEX IF NOT EXISTS idx_accessories_created_at ON accessories(created_at DESC);

-- Enable Row Level Security
ALTER TABLE accessories ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (anyone can view accessories)
CREATE POLICY "Public can view all accessories"
  ON accessories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Only authenticated users can insert accessories (for admin)
CREATE POLICY "Authenticated users can insert accessories"
  ON accessories
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Only authenticated users can update accessories (for admin)
CREATE POLICY "Authenticated users can update accessories"
  ON accessories
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Only authenticated users can delete accessories (for admin)
CREATE POLICY "Authenticated users can delete accessories"
  ON accessories
  FOR DELETE
  TO authenticated
  USING (true);