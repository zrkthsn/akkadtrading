-- ========== 1. CREATE PARTS TABLE IF MISSING ==========
CREATE TABLE IF NOT EXISTS public.parts (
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

-- Add indexes for parts
CREATE INDEX IF NOT EXISTS idx_parts_brand ON parts(brand);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category);
CREATE INDEX IF NOT EXISTS idx_parts_is_featured ON parts(is_featured);

-- Enable RLS for parts
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;

-- Shared public policies for parts (if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'parts' AND policyname = 'Public can view all parts') THEN
        CREATE POLICY "Public can view all parts" ON parts FOR SELECT TO anon, authenticated USING (true);
    END IF;
END $$;

-- ========== 2. NEW ACCESSORIES ==========
-- Using 'ON CONFLICT' or checking for existence to prevent duplicates
INSERT INTO accessories (name, brand, category, description, price, primary_image, sub_images, specifications, features, in_stock, is_featured)
SELECT 'Apex Tech Racing Gloves', 'Invelta Performance', 'Gloves', 'Professional-grade racing gloves with kangaroo leather palms and reinforced carbon fiber knuckle protection.', 189.99, '/products/gloves.png', ARRAY[]::text[], '{"Material": "Kangaroo Leather"}'::jsonb, ARRAY['Pre-curved fingers']::text[], true, true
WHERE NOT EXISTS (SELECT 1 FROM accessories WHERE name = 'Apex Tech Racing Gloves');

INSERT INTO accessories (name, brand, category, description, price, primary_image, sub_images, specifications, features, in_stock, is_featured)
SELECT 'GS-1 Carbon Full-Face Helmet', 'Invelta Racing', 'Helmet', 'Ultra-lightweight full-face helmet constructed from 3K aerospace-grade carbon fiber.', 699.00, '/products/helmet.png', ARRAY[]::text[], '{"Shell": "3K Carbon Fiber"}'::jsonb, ARRAY['Emergency release cheek pads']::text[], true, true
WHERE NOT EXISTS (SELECT 1 FROM accessories WHERE name = 'GS-1 Carbon Full-Face Helmet');

INSERT INTO accessories (name, brand, category, description, price, primary_image, sub_images, specifications, features, in_stock, is_featured)
SELECT 'Stealth V2 Racing Jacket', 'Invelta Performance', 'Jacket', 'Sleek, all-black racing jacket crafted from premium full-grain leather.', 549.99, '/products/jacket.png', ARRAY[]::text[], '{"Material": "1.3mm Full-Grain Leather"}'::jsonb, ARRAY['Perforated cooling panels']::text[], true, true
WHERE NOT EXISTS (SELECT 1 FROM accessories WHERE name = 'Stealth V2 Racing Jacket');


-- ========== 3. NEW PARTS ==========
INSERT INTO parts (name, brand, category, description, price, primary_image, sub_images, specifications, compatible_models, part_number, in_stock, is_featured)
SELECT 'Akrapovic Titanium Slip-On', 'Akrapovic', 'Exhaust', 'High-performance titanium slip-on exhaust with a handcrafted carbon fiber end-cap.', 1199.99, '/products/exhaust.png', '[]'::jsonb, '{"Material": "Grade 1 Titanium"}'::jsonb, '["Yamaha R6"]'::jsonb, 'AK-T1-600', true, true
WHERE NOT EXISTS (SELECT 1 FROM parts WHERE name = 'Akrapovic Titanium Slip-On');

INSERT INTO parts (name, brand, category, description, price, primary_image, sub_images, specifications, compatible_models, part_number, in_stock, is_featured)
SELECT 'Brembo GP4-RS Caliper Kit', 'Brembo', 'Brake Systems', 'High-performance monoblock radial calipers finished in signature Brembo Red.', 949.00, '/products/brakes.png', '[]'::jsonb, '{"Construction": "Monoblock Aluminum"}'::jsonb, '["Ducati Panigale V4"]'::jsonb, 'BR-GP4RS-RED', true, true
WHERE NOT EXISTS (SELECT 1 FROM parts WHERE name = 'Brembo GP4-RS Caliper Kit');
