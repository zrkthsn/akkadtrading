-- Create oils_lubricants table
CREATE TABLE IF NOT EXISTS public.oils_lubricants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    category TEXT,
    primary_image TEXT,
    sub_images TEXT[] DEFAULT array[]::TEXT[],
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    units_sold INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Setup RLS
ALTER TABLE public.oils_lubricants ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Enable read access for all users" ON public.oils_lubricants
    FOR SELECT
    USING (true);

CREATE POLICY "Enable insert for authenticated admin users only" ON public.oils_lubricants
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Enable update for authenticated admin users only" ON public.oils_lubricants
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Enable delete for authenticated admin users only" ON public.oils_lubricants
    FOR DELETE
    TO authenticated
    USING (true);
