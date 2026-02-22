-- Migration: Rename motorcycles table to automotive and update related objects
DO $$
BEGIN
    -- Rename table if it exists as motorcycles
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'motorcycles') THEN
        ALTER TABLE motorcycles RENAME TO automotive;
    END IF;

    -- Update constraint name
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'motorcycles_pkey') THEN
        ALTER TABLE automotive RENAME CONSTRAINT motorcycles_pkey TO automotive_pkey;
    END IF;

    -- Update trigger name
    IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_motorcycles_updated_at') THEN
        ALTER TRIGGER update_motorcycles_updated_at ON automotive RENAME TO update_automotive_updated_at;
    END IF;

    -- Update RLS policies
    IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can view motorcycles') THEN
        ALTER POLICY "Authenticated users can view motorcycles" ON automotive RENAME TO "Authenticated users can view vehicles";
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can insert motorcycles') THEN
        ALTER POLICY "Authenticated users can insert motorcycles" ON automotive RENAME TO "Authenticated users can insert vehicles";
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can update motorcycles') THEN
        ALTER POLICY "Authenticated users can update motorcycles" ON automotive RENAME TO "Authenticated users can update vehicles";
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can delete motorcycles') THEN
        ALTER POLICY "Authenticated users can delete motorcycles" ON automotive RENAME TO "Authenticated users can delete vehicles";
    END IF;

    -- Handle alternative policy names as well
    IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'Anyone can view motorcycles') THEN
        ALTER POLICY "Anyone can view motorcycles" ON automotive RENAME TO "Anyone can view automotive";
    END IF;
END $$;

-- Ensure all required columns exist in automotive
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'mileage') THEN
        ALTER TABLE automotive ADD COLUMN mileage integer DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'sold_price') THEN
        ALTER TABLE automotive ADD COLUMN sold_price numeric;
    END IF;
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'sold_at') THEN
        ALTER TABLE automotive ADD COLUMN sold_at timestamptz;
    END IF;
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'cost_price') THEN
        ALTER TABLE automotive ADD COLUMN cost_price numeric DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'buyer_name') THEN
        ALTER TABLE automotive ADD COLUMN buyer_name text;
    END IF;
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'automotive' AND column_name = 'buyer_phone') THEN
        ALTER TABLE automotive ADD COLUMN buyer_phone text;
    END IF;
END $$;

-- Ensure indexes exist with new names
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_motorcycles_brand' AND n.nspname = 'public') THEN
        ALTER INDEX idx_motorcycles_brand RENAME TO idx_automotive_brand;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_motorcycles_style' AND n.nspname = 'public') THEN
        ALTER INDEX idx_motorcycles_style RENAME TO idx_automotive_style;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_motorcycles_year' AND n.nspname = 'public') THEN
        ALTER INDEX idx_motorcycles_year RENAME TO idx_automotive_year;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_motorcycles_is_featured' AND n.nspname = 'public') THEN
        ALTER INDEX idx_motorcycles_is_featured RENAME TO idx_automotive_is_featured;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_motorcycles_created_at' AND n.nspname = 'public') THEN
        ALTER INDEX idx_motorcycles_created_at RENAME TO idx_automotive_created_at;
    END IF;
END $$;
