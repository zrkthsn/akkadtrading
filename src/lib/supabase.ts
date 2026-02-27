import { createClient } from '@supabase/supabase-js';
export * from './types';
import type { AutomotiveItem, Accessory, Part, Lead, LeadInsert, NewsItem, Appointment, AppointmentInsert } from './types';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ---------------------------------------------------------------------------
// Automotive service
// ---------------------------------------------------------------------------
export const automotiveService = {
  async getAll(): Promise<AutomotiveItem[]> {
    const { data, error } = await supabase
      .from('automotive')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch automotive items: ${error.message}`);
    return data || [];
  },

  async getFeatured(): Promise<AutomotiveItem[]> {
    try {
      const { data, error } = await supabase
        .from('automotive')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) return data;
    } catch {
      // Fallback
    }

    const all = await this.getAll();
    return all.slice(0, 3);
  },

  async getById(id: string): Promise<AutomotiveItem | null> {
    const { data, error } = await supabase
      .from('automotive')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch automotive item: ${error.message}`);
    }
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
// Accessory service
// ---------------------------------------------------------------------------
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
    try {
      const { data, error } = await supabase
        .from('accessories')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) return data;
    } catch {
      // Fallback
    }
    const all = await this.getAll();
    return all.slice(0, 6);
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
    const { data, error } = await supabase.from('accessories').select('brand');
    if (error) return [];
    return [...new Set(data.map(item => item.brand))].sort();
  },

  async getCategories(): Promise<string[]> {
    const { data, error } = await supabase.from('accessories').select('category');
    if (error) return [];
    return [...new Set(data.filter(i => i.category).map(item => item.category!))].sort();
  }
};

// ---------------------------------------------------------------------------
// Parts service
// ---------------------------------------------------------------------------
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
    const { data, error } = await supabase.from('parts').select('brand');
    if (error) return [];
    return [...new Set(data.map(item => item.brand))].sort();
  },

  async getCategories(): Promise<string[]> {
    const { data, error } = await supabase.from('parts').select('compatibility');
    if (error) return [];
    return [...new Set(data.filter(i => i.compatibility).map(item => item.compatibility!))].sort();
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
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch news: ${error.message}`);
    return data || [];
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
    // Check if there is an appointment within the same block
    // Assuming appointments take an hour block for now, or check exact start time
    const start = new Date(startTime);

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
