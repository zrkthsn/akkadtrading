import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Automotive interface
export interface AutomotiveItem {
  id: string;
  model: string;
  brand: string;
  year: number;
  engine: string;
  style: string;
  description: string;
  primary_image: string;
  sub_images: string[];
  specifications: Record<string, string>;
  features: string[];
  warranty: string;
  availability: string;
  is_featured: boolean;
  mileage: number;
  cost_price: number;
  sold_price: number | null;
  sold_at: string | null;
  buyer_name: string | null;
  buyer_phone: string | null;
  created_at: string;
  updated_at: string;
}

// Automotive service functions
export const automotiveService = {
  // Get all automotive items
  async getAll(): Promise<AutomotiveItem[]> {

    const { data, error } = await supabase
      .from('automotive')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {

      throw new Error(`Failed to fetch automotive items: ${error.message}`);
    }

    return data || [];
  },

  // Get featured automotive items
  async getFeatured(): Promise<AutomotiveItem[]> {

    const { data, error } = await supabase
      .from('automotive')
      .select('*')
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) {

      throw new Error(`Failed to fetch featured automotive items: ${error.message}`);
    }

    return data || [];
  },

  // Get automotive item by ID
  async getById(id: string): Promise<AutomotiveItem | null> {

    const { data, error } = await supabase
      .from('automotive')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {

        return null;
      }

      throw new Error(`Failed to fetch automotive item: ${error.message}`);
    }

    return data;
  },

  // Filter automotive items
  async filter(filters: {
    brand?: string;
    style?: string;
    searchTerm?: string;
  }): Promise<AutomotiveItem[]> {

    let query = supabase
      .from('automotive')
      .select('*');

    // Apply brand filter
    if (filters.brand && filters.brand !== 'all') {
      query = query.eq('brand', filters.brand);
    }

    // Apply style filter
    if (filters.style && filters.style !== 'all') {
      query = query.eq('style', filters.style);
    }

    // Apply search term filter
    if (filters.searchTerm) {
      const searchTerm = filters.searchTerm.toLowerCase();
      query = query.or(`model.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%,style.ilike.%${searchTerm}%,engine.ilike.%${searchTerm}%`);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {

      throw new Error(`Failed to filter automotive items: ${error.message}`);
    }

    return data || [];
  },

  // Get unique brands
  async getBrands(): Promise<string[]> {

    const { data, error } = await supabase
      .from('automotive')
      .select('brand')
      .order('brand');

    if (error) {

      throw new Error(`Failed to fetch brands: ${error.message}`);
    }

    const brands = [...new Set(data?.map(item => item.brand) || [])].sort();

    return brands;
  },

  // Get unique styles
  async getStyles(): Promise<string[]> {

    const { data, error } = await supabase
      .from('automotive')
      .select('style')
      .order('style');

    if (error) {

      throw new Error(`Failed to fetch styles: ${error.message}`);
    }

    const styles = [...new Set(data?.map(item => item.style) || [])].sort();

    return styles;
  },

  // Add a new automotive item (for admin use)
  async create(automotive: Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>): Promise<AutomotiveItem> {

    const { data, error } = await supabase
      .from('automotive')
      .insert([automotive])
      .select()
      .single();

    if (error) {

      throw new Error(`Failed to create automotive item: ${error.message}`);
    }

    return data;
  },

  // Update an automotive item (for admin use)
  async update(id: string, updates: Partial<Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>>): Promise<AutomotiveItem> {

    const { data, error } = await supabase
      .from('automotive')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {

      throw new Error(`Failed to update automotive item: ${error.message}`);
    }

    return data;
  },

  // Delete an automotive item (for admin use)
  async delete(id: string): Promise<void> {

    const { error } = await supabase
      .from('automotive')
      .delete()
      .eq('id', id);

    if (error) {

      throw new Error(`Failed to delete automotive item: ${error.message}`);
    }

  }
};

export interface Accessory {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number | null;
  primary_image: string;
  sub_images: string[];
  specifications: Record<string, string>;
  features: string[];
  in_stock: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export const accessoryService = {
  async getAll(): Promise<Accessory[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch accessories: ${error.message}`);
    return data || [];
  },

  async getFeatured(): Promise<Accessory[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured accessories: ${error.message}`);
    return data || [];
  },

  async getById(id: string): Promise<Accessory | null> {
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch accessory: ${error.message}`);
    return data;
  },

  async getBrands(): Promise<string[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select('brand')
      .order('brand');

    if (error) throw new Error(`Failed to fetch brands: ${error.message}`);
    return [...new Set(data?.map(item => item.brand) || [])].sort();
  },

  async getCategories(): Promise<string[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select('category')
      .order('category');

    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return [...new Set(data?.map(item => item.category) || [])].sort();
  }
};

export interface Part {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number | null;
  primary_image: string;
  sub_images: string[];
  specifications: Record<string, string>;
  compatible_models: string[];
  part_number: string | null;
  in_stock: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export const partService = {
  async getAll(): Promise<Part[]> {
    const { data, error } = await supabase
      .from('parts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch parts: ${error.message}`);
    return data || [];
  },

  async getById(id: string): Promise<Part | null> {
    const { data, error } = await supabase
      .from('parts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch part: ${error.message}`);
    return data;
  },

  async getBrands(): Promise<string[]> {
    const { data, error } = await supabase
      .from('parts')
      .select('brand')
      .order('brand');

    if (error) throw new Error(`Failed to fetch brands: ${error.message}`);
    return [...new Set(data?.map(item => item.brand) || [])].sort();
  },

  async getCategories(): Promise<string[]> {
    const { data, error } = await supabase
      .from('parts')
      .select('category')
      .order('category');

    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return [...new Set(data?.map(item => item.category) || [])].sort();
  }
};

export interface Lead {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  location: string | null;
  product_id: string | null;
  product_name: string | null;
  product_type: 'automotive' | 'accessory' | 'part' | null;
  status: 'new' | 'contacted' | 'qualified' | 'closed' | 'lost';
  created_at: string;
  updated_at: string;
}

export const leadService = {
  async create(lead: Omit<Lead, 'id' | 'status' | 'created_at' | 'updated_at'>): Promise<Lead> {

    const { error } = await supabase
      .from('leads')
      .insert([lead]);

    if (error) {

      throw new Error(`Failed to register lead: ${error.message}`);
    }

    return {} as Lead; // Return empty object as we don't need the result in the UI
  },

  async getAll(): Promise<Lead[]> {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {

      throw new Error(`Failed to fetch leads: ${error.message}`);
    }

    return data || [];
  },

  async updateStatus(id: string, status: Lead['status']): Promise<Lead> {
    const { data, error } = await supabase
      .from('leads')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {

      throw new Error(`Failed to update lead status: ${error.message}`);
    }

    return data;
  }
};