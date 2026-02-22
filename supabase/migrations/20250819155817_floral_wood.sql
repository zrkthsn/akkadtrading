/*
  # Create motorcycles inventory table

  1. New Tables
    - `motorcycles`
      - `id` (uuid, primary key)
      - `model` (text, motorcycle model name)
      - `brand` (text, manufacturer brand)
      - `year` (integer, model year)
      - `engine` (text, engine specifications)
      - `style` (text, motorcycle style/category)
      - `description` (text, detailed description)
      - `primary_image` (text, main image URL)
      - `sub_images` (text array, additional image URLs)
      - `specifications` (jsonb, technical specifications)
      - `features` (text array, list of features)
      - `warranty` (text, warranty information)
      - `availability` (text, availability status)
      - `is_featured` (boolean, featured on homepage)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `motorcycles` table
    - Add policy for public read access
    - Add policy for authenticated users to manage data
*/

CREATE TABLE IF NOT EXISTS motorcycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model text NOT NULL,
  brand text NOT NULL,
  year integer NOT NULL,
  engine text NOT NULL,
  style text NOT NULL,
  description text NOT NULL,
  primary_image text NOT NULL,
  sub_images text[] DEFAULT '{}',
  specifications jsonb DEFAULT '{}',
  features text[] DEFAULT '{}',
  warranty text DEFAULT '2 Years Unlimited Mileage',
  availability text DEFAULT 'Available',
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE motorcycles ENABLE ROW LEVEL SECURITY;

-- Policy for public read access (anyone can view motorcycles)
CREATE POLICY "Anyone can view motorcycles"
  ON motorcycles
  FOR SELECT
  TO public
  USING (true);

-- Policy for authenticated users to insert motorcycles
CREATE POLICY "Authenticated users can insert motorcycles"
  ON motorcycles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy for authenticated users to update motorcycles
CREATE POLICY "Authenticated users can update motorcycles"
  ON motorcycles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy for authenticated users to delete motorcycles
CREATE POLICY "Authenticated users can delete motorcycles"
  ON motorcycles
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_motorcycles_brand ON motorcycles(brand);
CREATE INDEX IF NOT EXISTS idx_motorcycles_style ON motorcycles(style);
CREATE INDEX IF NOT EXISTS idx_motorcycles_year ON motorcycles(year);
CREATE INDEX IF NOT EXISTS idx_motorcycles_is_featured ON motorcycles(is_featured);
CREATE INDEX IF NOT EXISTS idx_motorcycles_created_at ON motorcycles(created_at DESC);

-- Insert sample data
INSERT INTO motorcycles (
  model, brand, year, engine, style, description, primary_image, sub_images,
  specifications, features, warranty, availability, is_featured
) VALUES 
(
  'Shadow Phantom',
  'Ducati',
  2024,
  '1200cc',
  'Street',
  'The Shadow Phantom represents the pinnacle of street bike engineering. With its aggressive styling and uncompromising performance, this machine is built for riders who demand excellence in every aspect of their ride.',
  'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=800',
  ARRAY[
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/163210/motorcycles-race-helmets-pilots-163210.jpeg?auto=compress&cs=tinysrgb&w=600'
  ],
  '{
    "displacement": "1198cc",
    "power": "155 HP @ 9,750 RPM",
    "torque": "95 lb-ft @ 7,500 RPM",
    "transmission": "6-speed",
    "fuelCapacity": "4.5 gallons",
    "weight": "420 lbs",
    "seatHeight": "32.7 inches",
    "wheelbase": "57.3 inches"
  }'::jsonb,
  ARRAY[
    'Traction Control System',
    'ABS Braking System',
    'Quick Shifter',
    'Riding Modes (Sport/Touring/Urban)',
    'LED Lighting Package',
    'Digital Dashboard',
    'Heated Grips',
    'USB Charging Port'
  ],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  true
),
(
  'Thunder Beast',
  'Yamaha',
  2023,
  '900cc',
  'Cruiser',
  'The Thunder Beast combines classic cruiser styling with modern performance and comfort. Perfect for long rides and commanding presence on any road.',
  'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=800',
  ARRAY[
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/163210/motorcycles-race-helmets-pilots-163210.jpeg?auto=compress&cs=tinysrgb&w=600'
  ],
  '{
    "displacement": "942cc",
    "power": "85 HP @ 7,000 RPM",
    "torque": "75 lb-ft @ 4,500 RPM",
    "transmission": "5-speed",
    "fuelCapacity": "5.2 gallons",
    "weight": "485 lbs",
    "seatHeight": "28.5 inches",
    "wheelbase": "64.2 inches"
  }'::jsonb,
  ARRAY[
    'Cruise Control',
    'ABS Braking System',
    'Low Seat Height',
    'Chrome Exhaust System',
    'LED Lighting',
    'Analog/Digital Combo Display',
    'Comfortable Riding Position',
    'Large Fuel Tank'
  ],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  true
),
(
  'Lightning Strike',
  'Harley',
  2024,
  '1500cc',
  'Cruiser',
  'American muscle redefined with modern engineering and classic Harley-Davidson heritage.',
  'https://images.pexels.com/photos/163210/motorcycles-race-helmets-pilots-163210.jpeg?auto=compress&cs=tinysrgb&w=600',
  ARRAY[
    'https://images.pexels.com/photos/163210/motorcycles-race-helmets-pilots-163210.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=600'
  ],
  '{
    "displacement": "1500cc",
    "power": "95 HP @ 5,500 RPM",
    "torque": "110 lb-ft @ 3,500 RPM",
    "transmission": "6-speed",
    "fuelCapacity": "6.0 gallons",
    "weight": "650 lbs",
    "seatHeight": "26.5 inches",
    "wheelbase": "64.0 inches"
  }'::jsonb,
  ARRAY[
    'Milwaukee-Eight Engine',
    'ABS Braking System',
    'Cruise Control',
    'Chrome Package',
    'LED Lighting',
    'Infotainment System',
    'Security System',
    'Comfortable Seating'
  ],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  true
),
(
  'Volt Storm',
  'Electric',
  2024,
  'Electric',
  'Street',
  'Silent power, endless possibilities. The future of urban mobility.',
  'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=600',
  ARRAY[
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=600'
  ],
  '{
    "motor": "Electric Motor",
    "power": "100 HP",
    "torque": "140 lb-ft",
    "battery": "15.5 kWh",
    "range": "200 miles",
    "weight": "485 lbs",
    "seatHeight": "31.5 inches",
    "chargingTime": "4 hours (fast charge)"
  }'::jsonb,
  ARRAY[
    'Regenerative Braking',
    'Multiple Riding Modes',
    'Fast Charging',
    'Mobile App Integration',
    'GPS Navigation',
    'Anti-theft System',
    'LED Lighting',
    'Digital Dashboard'
  ],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  false
),
(
  'Road Warrior',
  'BMW',
  2023,
  '1100cc',
  'Adventure',
  'Built for the journey ahead. Adventure touring at its finest.',
  'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=600',
  ARRAY[
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/163210/motorcycles-race-helmets-pilots-163210.jpeg?auto=compress&cs=tinysrgb&w=600'
  ],
  '{
    "displacement": "1100cc",
    "power": "125 HP @ 7,750 RPM",
    "torque": "85 lb-ft @ 6,250 RPM",
    "transmission": "6-speed",
    "fuelCapacity": "5.3 gallons",
    "weight": "525 lbs",
    "seatHeight": "32.7 inches",
    "wheelbase": "59.6 inches"
  }'::jsonb,
  ARRAY[
    'Dynamic ESA Suspension',
    'ABS Pro',
    'Traction Control',
    'Riding Modes',
    'LED Lighting',
    'TFT Display',
    'Heated Grips',
    'Luggage System Ready'
  ],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  false
);