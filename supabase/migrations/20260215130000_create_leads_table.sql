-- Create leads table for lead capture system
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  location text,
  product_id uuid,
  product_name text,
  product_type text, -- 'automotive', 'accessory', 'part'
  status text DEFAULT 'new', -- 'new', 'contacted', 'qualified', 'closed', 'lost'
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Allow public to insert leads (potential customers filling out the form)
-- We use TO anon, authenticated to cover both cases
CREATE POLICY "Anyone can insert leads" 
  ON public.leads 
  FOR INSERT 
  TO anon, authenticated 
  WITH CHECK (true);

-- Only authenticated users (admins/staff) can view and manage leads
CREATE POLICY "Authenticated users can view leads" 
  ON public.leads 
  FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can update leads" 
  ON public.leads 
  FOR UPDATE 
  TO authenticated 
  USING (true);

CREATE POLICY "Authenticated users can delete leads" 
  ON public.leads 
  FOR DELETE 
  TO authenticated 
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON public.leads(phone);
