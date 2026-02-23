import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as mockData from './mockData';
export * from './types';
import type { AutomotiveItem, Accessory, Part, Lead } from './types';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if we should use mock mode
export const isMockMode = !supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('example.supabase.co');

if (isMockMode) {
  console.warn('⚠️ App is running in Mock Mode. Live data is not being fetched.');
}

// Minimal mock for supabase client to prevent runtime errors in AuthContext
const mockSupabase = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
    signInWithPassword: async () => ({ data: {}, error: null }),
    signOut: async () => ({ error: null }),
  }
};

export const supabase = (isMockMode
  ? (mockSupabase as unknown)
  : createClient(supabaseUrl, supabaseAnonKey)) as SupabaseClient;


// Automotive service functions
export const automotiveService = {
  // Get all automotive items
  async getAll(): Promise<AutomotiveItem[]> {
    if (isMockMode) return mockData.mockVehicles;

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
    if (isMockMode) return mockData.mockVehicles.filter(v => v.is_featured);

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
    if (isMockMode) return mockData.mockVehicles.find(v => v.id === id) || null;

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
    if (isMockMode) {
      let filtered = [...mockData.mockVehicles];
      if (filters.brand && filters.brand !== 'all') {
        filtered = filtered.filter(v => v.brand === filters.brand);
      }
      if (filters.style && filters.style !== 'all') {
        filtered = filtered.filter(v => v.style === filters.style);
      }
      if (filters.searchTerm) {
        const s = filters.searchTerm.toLowerCase();
        filtered = filtered.filter(v =>
          v.model.toLowerCase().includes(s) ||
          v.brand.toLowerCase().includes(s) ||
          v.style.toLowerCase().includes(s) ||
          v.engine.toLowerCase().includes(s)
        );
      }
      return filtered;
    }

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
    if (isMockMode) return [...new Set(mockData.mockVehicles.map(v => v.brand))].sort();

    const { data, error } = await supabase
      .from('automotive')
      .select('brand')
      .order('brand');

    if (error) {

      throw new Error(`Failed to fetch brands: ${error.message}`);
    }

    const brands = [...new Set((data || []).map((item: { brand: string }) => item.brand))].sort();

    return brands;
  },

  // Get unique styles
  async getStyles(): Promise<string[]> {
    if (isMockMode) return [...new Set(mockData.mockVehicles.map(v => v.style))].sort();

    const { data, error } = await supabase
      .from('automotive')
      .select('style')
      .order('style');

    if (error) {

      throw new Error(`Failed to fetch styles: ${error.message}`);
    }

    const styles = [...new Set((data || []).map((item: { style: string }) => item.style))].sort();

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


export const accessoryService = {
  async getAll(): Promise<Accessory[]> {
    if (isMockMode) return mockData.mockAccessories;
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch accessories: ${error.message}`);
    return data || [];
  },

  async getFeatured(): Promise<Accessory[]> {
    if (isMockMode) return mockData.mockAccessories.filter(a => a.is_featured);
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured accessories: ${error.message}`);
    return data || [];
  },

  async getById(id: string): Promise<Accessory | null> {
    if (isMockMode) return mockData.mockAccessories.find(a => a.id === id) || null;
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch accessory: ${error.message}`);
    return data;
  },

  async getBrands(): Promise<string[]> {
    if (isMockMode) return [...new Set(mockData.mockAccessories.map(a => a.brand))].sort();
    const { data, error } = await supabase
      .from('accessories')
      .select('brand')
      .order('brand');

    if (error) throw new Error(`Failed to fetch brands: ${error.message}`);
    return [...new Set((data || []).map((item: { brand: string }) => item.brand))].sort();
  },

  async getCategories(): Promise<string[]> {
    if (isMockMode) return [...new Set(mockData.mockAccessories.map(a => a.category))].sort();
    const { data, error } = await supabase
      .from('accessories')
      .select('category')
      .order('category');

    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return [...new Set((data || []).map((item: { category: string }) => item.category))].sort();
  }
};


export const partService = {
  async getAll(): Promise<Part[]> {
    if (isMockMode) return mockData.mockParts;
    const { data, error } = await supabase
      .from('parts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch parts: ${error.message}`);
    return data || [];
  },

  async getById(id: string): Promise<Part | null> {
    if (isMockMode) return mockData.mockParts.find(p => p.id === id) || null;
    const { data, error } = await supabase
      .from('parts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch part: ${error.message}`);
    return data;
  },

  async getBrands(): Promise<string[]> {
    if (isMockMode) return [...new Set(mockData.mockParts.map(p => p.brand))].sort();
    const { data, error } = await supabase
      .from('parts')
      .select('brand')
      .order('brand');

    if (error) throw new Error(`Failed to fetch brands: ${error.message}`);
    return [...new Set((data as { brand: string }[] | null)?.map((item) => item.brand) || [])].sort();
  },

  async getCategories(): Promise<string[]> {
    if (isMockMode) return [...new Set(mockData.mockParts.map(p => p.category))].sort();
    const { data, error } = await supabase
      .from('parts')
      .select('category')
      .order('category');

    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return [...new Set((data as { category: string }[] | null)?.map((item: { category: string }) => item.category) || [])].sort();
  }
};


export const leadService = {
  async create(lead: Omit<Lead, 'id' | 'status' | 'created_at' | 'updated_at'>): Promise<Lead> {
    if (isMockMode) {
      console.log('Mock: Lead registered:', lead);
      return { ...lead, id: 'mock-id', status: 'new', created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as Lead;
    }

    const { error } = await supabase
      .from('leads')
      .insert([lead]);

    if (error) {

      throw new Error(`Failed to register lead: ${error.message}`);
    }

    return {} as Lead; // Return empty object as we don't need the result in the UI
  },

  async getAll(): Promise<Lead[]> {
    if (isMockMode) return mockData.mockLeads;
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
    if (isMockMode) {
      return { id, status, updated_at: new Date().toISOString() } as Lead;
    }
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