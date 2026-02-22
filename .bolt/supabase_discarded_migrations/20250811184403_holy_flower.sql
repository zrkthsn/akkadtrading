/*
  # Add Sample Motorcycle Data

  1. Data
    - Insert 6 sample motorcycles with complete information
    - Mix of different brands and styles
    - All with proper images and specifications

  2. Security
    - Uses existing RLS policies
    - Public read access maintained
*/

-- Insert sample motorcycles
INSERT INTO motorcycles (
  model, brand, year, engine, style, description, primary_image, sub_images, 
  specifications, features, warranty, availability, is_featured
) VALUES 
(
  'Ninja ZX-10R', 'Kawasaki', 2024, '998cc Inline-4', 'Sport',
  'The ultimate track-focused superbike with race-proven technology and uncompromising performance.',
  'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg'
  ],
  '{"Power": "200 HP", "Torque": "114 Nm", "Weight": "207 kg", "Top Speed": "299 km/h"}'::jsonb,
  ARRAY['Traction Control', 'Quick Shifter', 'Launch Control', 'ABS', 'Multiple Riding Modes'],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  true
),
(
  'Street Triple RS', 'Triumph', 2024, '765cc Triple', 'Naked',
  'Pure riding excitement with distinctive triple engine sound and agile handling.',
  'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg'
  ],
  '{"Power": "123 HP", "Torque": "79 Nm", "Weight": "166 kg", "Top Speed": "240 km/h"}'::jsonb,
  ARRAY['Ride-by-Wire', 'Traction Control', 'ABS', 'TFT Display', 'USB Charging'],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  true
),
(
  'Panigale V4', 'Ducati', 2024, '1103cc V4', 'Sport',
  'Italian engineering excellence with MotoGP-derived technology and stunning design.',
  'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg'
  ],
  '{"Power": "214 HP", "Torque": "124 Nm", "Weight": "195 kg", "Top Speed": "300+ km/h"}'::jsonb,
  ARRAY['Cornering ABS', 'Traction Control', 'Wheelie Control', 'Engine Brake Control', 'Quick Shift'],
  '2 Years Unlimited Mileage',
  'Pre-Order - Arriving Soon',
  true
),
(
  'R1250GS', 'BMW', 2024, '1254cc Boxer Twin', 'Adventure',
  'The ultimate adventure touring machine for any terrain and any distance.',
  'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg'
  ],
  '{"Power": "136 HP", "Torque": "143 Nm", "Weight": "249 kg", "Fuel Tank": "20L"}'::jsonb,
  ARRAY['Dynamic ESA', 'Riding Modes', 'Hill Start Control', 'ABS Pro', 'TFT Display'],
  '3 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  false
),
(
  'MT-09', 'Yamaha', 2024, '889cc Triple', 'Naked',
  'Raw power and torque with distinctive crossplane triple engine character.',
  'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg'
  ],
  '{"Power": "119 HP", "Torque": "93 Nm", "Weight": "189 kg", "Top Speed": "230 km/h"}'::jsonb,
  ARRAY['Traction Control', 'Slide Control', 'Quick Shifter', 'ABS', 'TFT Display'],
  '2 Years Unlimited Mileage',
  'In Stock - Ready for Delivery',
  false
),
(
  'CBR1000RR-R', 'Honda', 2024, '999cc Inline-4', 'Sport',
  'Track-bred superbike with MotoGP technology and uncompromising performance.',
  'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
  ARRAY[
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg',
    'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg',
    'https://images.pexels.com/photos/1119796/pexels-photo-1119796.jpeg'
  ],
  '{"Power": "214 HP", "Torque": "113 Nm", "Weight": "201 kg", "Top Speed": "299 km/h"}'::jsonb,
  ARRAY['Honda Selectable Torque Control', 'Wheelie Control', 'Engine Brake Control', 'Quick Shifter', 'Launch Control'],
  '2 Years Unlimited Mileage',
  'Pre-Order - Arriving Soon',
  false
);