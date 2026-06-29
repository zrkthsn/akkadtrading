import { createClient } from '@supabase/supabase-js';
export * from './types';
import type { AutomotiveItem, Accessory, Part, Oil, Lead, LeadInsert, NewsItem, Appointment, AppointmentInsert } from './types';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create client only if credentials are available, otherwise create a mock client
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        storageKey: 'mantash-web-auth-session-v3',
        autoRefreshToken: true,
        detectSessionInUrl: true,
      }
    })
 : createClient('http://localhost:54321', 'dummy-key'); // Dummy client for dev without env

// ---------------------------------------------------------------------------
// Automotive service
// ---------------------------------------------------------------------------

const LIST_COLUMNS = `
  id, model, brand, year, engine, style, description, availability, is_featured, 
  mileage, price, show_price, badge, color, transmission, primary_image, created_at
`.replace(/\s+/g, '');

const DETAIL_COLUMNS = `
  id, model, brand, year, engine, style, description, specifications, features, 
  warranty, availability, is_featured, mileage, price, show_price, badge, color, transmission, 
  primary_image, sub_images, created_at, updated_at
`.replace(/\s+/g, '');

export const automotiveService = {
  async fetchVehicleImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('automotive').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      console.error('Error fetching vehicle image:', err);
      return type === 'primary' ? '' : [];
    }
  },
  async getAll(): Promise<AutomotiveItem[]> {
    const { data, error } = await supabase
      .from('automotive')
      .select(LIST_COLUMNS)
      .eq('is_public', true)
      .is('sold_at', null)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch automotive items: ${error.message}`);
    return data || [];
  },

  async getFeatured(): Promise<AutomotiveItem[]> {
    const { data, error } = await supabase
      .from('automotive')
      .select(LIST_COLUMNS)
      .eq('is_public', true)
      .eq('is_featured', true)
      .is('sold_at', null)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured automotive items: ${error.message}`);
    return data || [];
  },

  async getById(id: string): Promise<AutomotiveItem | null> {
    const { data, error } = await supabase
      .from('automotive')
      .select(DETAIL_COLUMNS)
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch automotive item: ${error.message}`);
    return data;
  },

  // Admin methods
  async create(item: Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>): Promise<AutomotiveItem> {
    const { data, error } = await supabase
      .from('automotive')
      .insert([item])
      .select()
      .single();

    if (error) throw new Error(`Failed to create automotive item: ${error.message}`);
    return data;
  },

  async update(id: string, updates: Partial<Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>>): Promise<AutomotiveItem> {
    const { data, error } = await supabase
      .from('automotive')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update automotive item: ${error.message}`);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('automotive')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete automotive item: ${error.message}`);
  },
};

// ---------------------------------------------------------------------------
// Accessories service
// ---------------------------------------------------------------------------

const ACCESSORY_LIST_COLUMNS = `
  id, name, brand, description, price, show_price, category, primary_image, 
  stock_quantity, is_featured, created_at
`.replace(/\s+/g, '');

export const accessoryService = {
  async getAll(): Promise<Accessory[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select(ACCESSORY_LIST_COLUMNS)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch accessories: ${error.message}`);
    return (data as any) || [];
  },

  async getFeatured(): Promise<Accessory[]> {
    const { data, error } = await supabase
      .from('accessories')
      .select(ACCESSORY_LIST_COLUMNS)
      .eq('is_public', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured accessories: ${error.message}`);
    return (data as any) || [];
  },

  async getById(id: string): Promise<Accessory | null> {
    const { data, error } = await supabase
      .from('accessories')
      .select('id, name, brand, description, price, show_price, category, stock_quantity, units_sold, is_featured, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch accessory: ${error.message}`);
    return data;
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('accessories').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      console.error('Error fetching accessory image:', err);
      return type === 'primary' ? '' : [];
    }
  }
};

// ---------------------------------------------------------------------------
// Parts service
// ---------------------------------------------------------------------------

const PART_LIST_COLUMNS = `
  id, name, brand, price, part_number, compatibility, primary_image, 
  stock_quantity, is_featured, created_at
`.replace(/\s+/g, '');

export const partService = {
  async getAll(): Promise<Part[]> {
    const { data, error } = await supabase
      .from('parts')
      .select(PART_LIST_COLUMNS)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch parts: ${error.message}`);
    return (data as any) || [];
  },

  async getFeatured(): Promise<Part[]> {
    const { data, error } = await supabase
      .from('parts')
      .select(PART_LIST_COLUMNS)
      .eq('is_public', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured parts: ${error.message}`);
    return (data as any) || [];
  },

  async getById(id: string): Promise<Part | null> {
    const { data, error } = await supabase
      .from('parts')
      .select('id, name, brand, description, price, part_number, compatibility, stock_quantity, units_sold, is_featured, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch part: ${error.message}`);
    return data;
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('parts').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      console.error('Error fetching part image:', err);
      return type === 'primary' ? '' : [];
    }
  }
};

// ---------------------------------------------------------------------------
// Oils service
// ---------------------------------------------------------------------------

const OIL_LIST_COLUMNS = `
  id, name, brand, price, show_price, category, primary_image, 
  stock_quantity, is_featured, created_at
`.replace(/\s+/g, '');

export const oilService = {
  async getAll(): Promise<Oil[]> {
    const { data, error } = await supabase
      .from('oils_lubricants')
      .select(OIL_LIST_COLUMNS)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch oils & lubricants: ${error.message}`);
    return (data as any) || [];
  },

  async getFeatured(): Promise<Oil[]> {
    // First try to get oils marked as featured
    const { data, error } = await supabase
      .from('oils_lubricants')
      .select(OIL_LIST_COLUMNS)
      .eq('is_public', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch featured oils: ${error.message}`);
    
    // If we have featured oils, return them
    if (data && data.length > 0) return (data as any);
    
    // Fallback: fetch the 3 most recent public oils if none are marked featured
    const { data: fallbackData, error: fallbackError } = await supabase
      .from('oils_lubricants')
      .select(OIL_LIST_COLUMNS)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(3);

    if (fallbackError) throw new Error(`Failed to fetch oils: ${fallbackError.message}`);
    return (fallbackData as any) || [];
  },

  async getById(id: string): Promise<Oil | null> {
    const { data, error } = await supabase
      .from('oils_lubricants')
      .select('id, name, brand, description, price, show_price, category, stock_quantity, units_sold, is_featured, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch oil/lubricant: ${error.message}`);
    return data;
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('oils_lubricants').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      console.error('Error fetching oil image:', err);
      return type === 'primary' ? '' : [];
    }
  }
};

// ---------------------------------------------------------------------------
// Lead service
// ---------------------------------------------------------------------------
export const leadService = {
  async submitLead(lead: LeadInsert): Promise<string> {
    const { data, error } = await supabase
      .from('leads')
      .insert([{
        ...lead,
        status: 'new'
      }])
      .select('id')
      .single();

    if (error) {
      console.error('Lead submission detailed error:', error);
      throw new Error(`Failed to submit lead: ${error.message}`);
    }

    if (!data?.id) {
      throw new Error('Lead submitted but no ID returned. Please check RLS permissions.');
    }

    return data.id;
  },

  async updateLead(id: string, updates: Partial<Lead>): Promise<void> {
    const { error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Lead update detailed error:', error);
      throw new Error(`Failed to update lead: ${error.message}`);
    }
  },

  async updateStatus(id: string, status: Lead['status']): Promise<void> {
    const { error } = await supabase
      .from('leads')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw new Error(`Failed to update lead status: ${error.message}`);
  },

  async getAll(): Promise<Lead[]> {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch leads: ${error.message}`);
    return data || [];
  },
};

// ---------------------------------------------------------------------------
// News service
// ---------------------------------------------------------------------------
export const newsService = {
  async getAll(): Promise<NewsItem[]> {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase news fetch error:', error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Unexpected error fetching news:', err);
      return [];
    }
  },
};

// ---------------------------------------------------------------------------
// Appointment service
// ---------------------------------------------------------------------------
export const appointmentService = {
  async create(appointment: AppointmentInsert): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments')
      .insert([appointment])
      .select()
      .single();

    if (error) throw new Error(`Failed to create appointment: ${error.message}`);
    return data;
  },

  async checkConflict(startTime: string): Promise<boolean> {
    // Or we can just check if any appointment overlaps or starts at exactly that time
    // For simplicity, let's check exact start time
    const { data, error } = await supabase
      .from('appointments')
      .select('id')
      .eq('start_time', startTime)
      .not('status', 'eq', 'cancelled')
      .limit(1);

    if (error) {
      console.error('Error checking conflict:', error);
      return false; // Fail open or closed? Let's fail open for now, or just let DB handle.
    }

    return data && data.length > 0;
  }
};
