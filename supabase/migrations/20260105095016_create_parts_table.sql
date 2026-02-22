/*
  # Create Parts Inventory Database

  ## Overview
  This migration creates a comprehensive database for managing motorcycle parts
  inventory for the dealership website with full support for product details and compatibility.

  ## Tables Created
  
  ### 1. parts
  Main table storing all motorcycle parts data including:
  - **id** (uuid, primary key) - Unique identifier for each part
  - **name** (text) - Part name
  - **brand** (text) - Manufacturer brand name (indexed for filtering)
  - **category** (text) - Part category (indexed for filtering)
    Categories: Engine Parts, Brake Systems, Exhausts, Chains & Sprockets, 
    Electrical Components, Tires & Wheels, Suspension, Body & Frame, Others
  - **description** (text) - Detailed part description
  - **price** (numeric) - Part price (optional, can be null for "Contact for Price")
  - **primary_image** (text) - URL to main part image
  - **sub_images** (jsonb) - Array of additional image URLs
  - **specifications** (jsonb) - Key-value pairs of technical specs
  - **compatible_models** (jsonb) - Array of compatible motorcycle models/brands
  - **part_number** (text) - Manufacturer part number (optional)
  - **in_stock** (boolean) - Stock availability flag
  - **is_featured** (boolean) - Flag for featured parts
  - **created_at** (timestamptz) - Record creation timestamp
  - **updated_at** (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled
  - Public read access for all parts (unauthenticated users can browse)
  - Write operations require authentication (for admin panel)

  ## Indexes
  - Brand and category columns indexed for fast filtering
  - Part_number indexed for quick lookups
  - Created_at indexed for chronological ordering

  ## Performance
  - JSONB used for flexible specifications and compatibility data
  - Indexes on commonly queried fields
  - Optimized for read-heavy workload (public browsing)
*/

-- Create parts table
CREATE TABLE IF NOT EXISTS parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  price numeric(10, 2) DEFAULT NULL,
  primary_image text NOT NULL,
  sub_images jsonb DEFAULT '[]'::jsonb,
  specifications jsonb DEFAULT '{}'::jsonb,
  compatible_models jsonb DEFAULT '[]'::jsonb,
  part_number text DEFAULT NULL,
  in_stock boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_parts_brand ON parts(brand);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category);
CREATE INDEX IF NOT EXISTS idx_parts_part_number ON parts(part_number);
CREATE INDEX IF NOT EXISTS idx_parts_in_stock ON parts(in_stock);
CREATE INDEX IF NOT EXISTS idx_parts_is_featured ON parts(is_featured);
CREATE INDEX IF NOT EXISTS idx_parts_created_at ON parts(created_at DESC);

-- Enable Row Level Security
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (anyone can view parts)
CREATE POLICY "Public can view all parts"
  ON parts
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Only authenticated users can insert parts (for admin)
CREATE POLICY "Authenticated users can insert parts"
  ON parts
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Only authenticated users can update parts (for admin)
CREATE POLICY "Authenticated users can update parts"
  ON parts
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Only authenticated users can delete parts (for admin)
CREATE POLICY "Authenticated users can delete parts"
  ON parts
  FOR DELETE
  TO authenticated
  USING (true);