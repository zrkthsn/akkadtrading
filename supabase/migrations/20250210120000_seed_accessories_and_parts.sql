-- Seed accessories and parts with realistic motorcycle gear and parts content.
-- Images use Unsplash CDN (royalty-free). Replace with your own URLs or Supabase Storage later if needed.

-- ========== ACCESSORIES ==========
INSERT INTO accessories (name, brand, category, description, price, primary_image, sub_images, specifications, features, in_stock, is_featured) VALUES
-- Helmets
('RF-1400 Full Face Helmet', 'Shoei', 'Helmet', 'Premium full-face sport helmet with advanced aerodynamics, multiple shell sizes, and emergency quick-release cheek pads. DOT and Snell certified.', 649.99, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', '{}', '{}', '{}', true, true),
('Signet-X Full Face Helmet', 'Arai', 'Helmet', 'Hand-crafted oval-fit helmet with variable-axis shield system and removable liner. Ideal for long rides and touring.', 749.99, 'https://images.unsplash.com/photo-1549317661-97d3782a0c2d?w=800', '{}', '{}', '{}', true, true),
('RPHA 11 Pro Carbon', 'HJC', 'Helmet', 'Lightweight carbon-fiber shell with integrated sun visor and premium ventilation. Designed for sport and track use.', 449.99, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', '{}', '{}', '{}', true, false),
-- Gloves
('GP Pro R3 Gloves', 'Alpinestars', 'Gloves', 'Race-inspired short cuff gloves with kangaroo palm and carbon knuckle protection. Pre-curved fit for reduced fatigue.', 189.99, 'https://images.unsplash.com/photo-1622434648962-d1f463e63798?w=800', '{}', '{}', '{}', true, false),
('Full Metal D1 Gloves', 'Dainese', 'Gloves', 'Full-grain leather gloves with titanium knuckle guard and palm slider. Street and sport riding.', 159.99, 'https://images.unsplash.com/photo-1622434648962-d1f463e63798?w=800', '{}', '{}', '{}', true, false),
-- Jackets
('Podium Leather Jacket', 'Alpinestars', 'Jacket', 'Full-grain leather sport jacket with CE-approved armor at shoulders and elbows. Perforated panels for airflow.', 449.99, 'https://images.unsplash.com/photo-1609630872088-8a137b2e1b82?w=800', '{}', '{}', '{}', true, true),
('Carve Master 2 Textile Jacket', 'Dainese', 'Jacket', 'All-season textile jacket with removable thermal liner and D-Dry membrane. CE Level 2 armor included.', 329.99, 'https://images.unsplash.com/photo-1609630872088-8a137b2e1b82?w=800', '{}', '{}', '{}', true, false),
-- Riding Suits
('Missile Ignition One-Piece Suit', 'Alpinestars', 'Riding Suit', 'One-piece race suit with GP-Pro construction and bi-axial stretch panels. CE Level 2 armor and hump compatible.', 1299.99, 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800', '{}', '{}', '{}', true, false),
('Laguna Seca 4 One-Piece', 'Dainese', 'Riding Suit', 'Premium one-piece suit with D-Air compatibility and kangaroo leather in high-abrasion zones. For track and fast road.', 1499.99, 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800', '{}', '{}', '{}', true, false),
-- Boots
('Supertech R Boots', 'Alpinestars', 'Boots', 'Race boots with bi-injection armor, reinforced toe and heel, and adjustable calf. Compatible with toe sliders.', 449.99, 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800', '{}', '{}', '{}', true, false);

-- ========== PARTS ==========
INSERT INTO parts (name, brand, category, description, price, primary_image, sub_images, specifications, compatible_models, part_number, in_stock, is_featured) VALUES
-- Exhaust
('Slip-On Line Carbon', 'Akrapovic', 'Exhaust', 'Carbon fiber slip-on muffler with titanium link pipe. Improves sound and mid-range torque. Street legal with DB killer.', 899.99, 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800', '[]'::jsonb, '{}'::jsonb, '["Honda CBR600RR", "Yamaha R6"]'::jsonb, 'S-H6R11-CRC', true, true),
('R-77 Full System', 'Yoshimura', 'Exhaust', 'Full titanium exhaust system with stainless header. Race-derived design for maximum performance and weight savings.', 1299.99, 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800', '[]'::jsonb, '{}'::jsonb, '["Suzuki GSX-R750", "GSX-R1000"]'::jsonb, 'YOS-14100', true, true),
('GP Shorty Slip-On', 'SC Project', 'Exhaust', 'Compact slip-on with carbon fiber can. Aggressive sound and minimal weight. Track and race use.', 549.99, 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800', '[]'::jsonb, '{}'::jsonb, '[]'::jsonb, NULL, true, false),
-- Brakes
('Racing Brake Pads - Sintered', 'Brembo', 'Brake Systems', 'High-performance sintered brake pads for sport and track. Excellent bite and fade resistance. Front and rear sets available.', 89.99, 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800', '[]'::jsonb, '{}'::jsonb, '[]'::jsonb, 'P83 109', true, false),
('320mm Floating Disc - Pair', 'Brembo', 'Brake Systems', 'Pair of 320mm stainless steel floating rotors. Direct replacement for OEM. Fits multiple sport bike models.', 349.99, 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800', '[]'::jsonb, '{}'::jsonb, '["Kawasaki ZX-10R", "Suzuki GSX-R1000"]'::jsonb, '09.9825.10', true, true),
('HH Sintered Brake Pads', 'EBC', 'Brake Systems', 'Double-H sintered compound for street and sport. Improved stopping power over OEM. Front or rear.', 52.99, 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800', '[]'::jsonb, '{}'::jsonb, '[]'::jsonb, 'FA408HH', true, false),
-- Chains & Sprockets
('520 O-Ring Chain Kit', 'DID', 'Chains & Sprockets', '520 pitch O-ring chain with steel front and rear sprockets. Reduced weight and longer life. Kit includes master link.', 189.99, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800', '[]'::jsonb, '{}'::jsonb, '["Honda CBR500", "Kawasaki Ninja 400"]'::jsonb, 'DID-520VX2', true, false),
('Vortex Racing Sprocket Set', 'Vortex', 'Chains & Sprockets', 'Aluminum rear and steel front sprocket set. Multiple tooth options. Lightweight and durable for track use.', 129.99, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800', '[]'::jsonb, '{}'::jsonb, '[]'::jsonb, 'VRT-520', true, false),
-- Suspension
('Cartridge Kit - Front', 'Öhlins', 'Suspension', 'Drop-in cartridge kit for improved damping and adjustability. Rebound and compression adjustable. Fits many sport bikes.', 899.99, 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800', '[]'::jsonb, '{}'::jsonb, '["Yamaha R1", "Kawasaki ZX-10R"]'::jsonb, 'OLF-001', true, false),
-- Electrical
('LED Headlight Conversion Kit', 'Denali', 'Electrical Components', 'Plug-and-play LED headlight kit. Brighter output and lower draw. DOT compliant. Multiple bike applications.', 199.99, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', '[]'::jsonb, '{}'::jsonb, '[]'::jsonb, 'DNL-H7', true, false);
