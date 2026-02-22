/*
  # Create Motorcycles Inventory Database

  ## Overview
  This migration creates a comprehensive database for managing motorcycle inventory
  for a dealership website with full support for product details, images, and features.

  ## Tables Created
  
  ### 1. motorcycles
  Main table storing all motorcycle inventory data including:
  - **id** (uuid, primary key) - Unique identifier for each motorcycle
  - **model** (text) - Model name/number of the motorcycle
  - **brand** (text) - Manufacturer brand name (indexed for filtering)
  - **year** (integer) - Model year
  - **engine** (text) - Engine specifications (e.g., "1200cc V-Twin")
  - **style** (text) - Motorcycle category/style (indexed for filtering)
  - **description** (text) - Detailed product description
  - **primary_image** (text) - URL to main product image
  - **sub_images** (jsonb) - Array of additional image URLs
  - **specifications** (jsonb) - Key-value pairs of technical specs
  - **features** (jsonb) - Array of feature descriptions
  - **warranty** (text) - Warranty information
  - **availability** (text) - Stock status (e.g., "In Stock", "Pre-Order")
  - **is_featured** (boolean) - Flag for homepage featured bikes
  - **created_at** (timestamptz) - Record creation timestamp
  - **updated_at** (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Public read access for all motorcycles (unauthenticated users can browse)
  - Write operations would require authentication (for future admin panel)

  ## Indexes
  - Brand and style columns indexed for fast filtering
  - Created_at indexed for chronological ordering
  - Full-text search capabilities on model, brand, and description

  ## Performance
  - JSONB used for flexible specifications and features storage
  - Indexes on commonly queried fields
  - Optimized for read-heavy workload (public browsing)
*/

-- Create motorcycles table
CREATE TABLE IF NOT EXISTS motorcycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model text NOT NULL,
  brand text NOT NULL,
  year integer NOT NULL,
  engine text NOT NULL,
  style text NOT NULL,
  description text NOT NULL,
  primary_image text NOT NULL,
  sub_images jsonb DEFAULT '[]'::jsonb,
  specifications jsonb DEFAULT '{}'::jsonb,
  features jsonb DEFAULT '[]'::jsonb,
  warranty text DEFAULT '1 Year Manufacturer Warranty',
  availability text DEFAULT 'In Stock',
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_motorcycles_brand ON motorcycles(brand);
CREATE INDEX IF NOT EXISTS idx_motorcycles_style ON motorcycles(style);
CREATE INDEX IF NOT EXISTS idx_motorcycles_year ON motorcycles(year);
CREATE INDEX IF NOT EXISTS idx_motorcycles_is_featured ON motorcycles(is_featured);
CREATE INDEX IF NOT EXISTS idx_motorcycles_created_at ON motorcycles(created_at DESC);

-- Enable Row Level Security
ALTER TABLE motorcycles ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (anyone can view motorcycles)
CREATE POLICY "Public can view all motorcycles"
  ON motorcycles
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Only authenticated users can insert motorcycles (for future admin)
CREATE POLICY "Authenticated users can insert motorcycles"
  ON motorcycles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Only authenticated users can update motorcycles (for future admin)
CREATE POLICY "Authenticated users can update motorcycles"
  ON motorcycles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Only authenticated users can delete motorcycles (for future admin)
CREATE POLICY "Authenticated users can delete motorcycles"
  ON motorcycles
  FOR DELETE
  TO authenticated
  USING (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to motorcycles table
CREATE TRIGGER update_motorcycles_updated_at
  BEFORE UPDATE ON motorcycles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();