import { createClient } from '@supabase/supabase-js';
export * from './types';
import type { AutomotiveItem, Accessory, Part, Oil, Lead, LeadInsert, NewsItem, Appointment, AppointmentInsert, BlogPost } from './types';
import {
  FALLBACK_ACCESSORIES,
  FALLBACK_PARTS,
  FALLBACK_OILS,
  FALLBACK_AUTOMOTIVE,
  FALLBACK_NEWS
} from './fallbackData';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create client only if credentials are available, otherwise create a mock client
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        storageKey: 'akkad-web-auth-session-v3',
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
      const item = FALLBACK_AUTOMOTIVE.find(v => v.id === id);
      if (item) {
        return type === 'primary' ? item.primary_image : item.sub_images;
      }
      return type === 'primary' ? '' : [];
    }
  },
  async getAll(): Promise<AutomotiveItem[]> {
    try {
      const { data, error } = await supabase
        .from('automotive')
        .select(LIST_COLUMNS)
        .eq('is_public', true)
        .is('sold_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch automotive failed, using local catalog:', error.message);
        return FALLBACK_AUTOMOTIVE;
      }
      return (data && data.length > 0) ? data : FALLBACK_AUTOMOTIVE;
    } catch (err) {
      console.warn('Network/Supabase error on automotive, using fallback data:', err);
      return FALLBACK_AUTOMOTIVE;
    }
  },

  async getFeatured(): Promise<AutomotiveItem[]> {
    try {
      const { data, error } = await supabase
        .from('automotive')
        .select(LIST_COLUMNS)
        .eq('is_public', true)
        .eq('is_featured', true)
        .is('sold_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch featured automotive failed, using fallback:', error.message);
        return FALLBACK_AUTOMOTIVE.filter(i => i.is_featured);
      }
      return (data && data.length > 0) ? data : FALLBACK_AUTOMOTIVE.filter(i => i.is_featured);
    } catch (err) {
      return FALLBACK_AUTOMOTIVE.filter(i => i.is_featured);
    }
  },

  async getById(id: string): Promise<AutomotiveItem | null> {
    try {
      const { data, error } = await supabase
        .from('automotive')
        .select(DETAIL_COLUMNS)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
      return FALLBACK_AUTOMOTIVE.find(i => i.id === id) || null;
    } catch (err) {
      return FALLBACK_AUTOMOTIVE.find(i => i.id === id) || null;
    }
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
    try {
      const { data, error } = await supabase
        .from('accessories')
        .select(ACCESSORY_LIST_COLUMNS)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch accessories failed, using fallback data:', error.message);
        return FALLBACK_ACCESSORIES;
      }
      return (data && data.length > 0) ? (data as any) : FALLBACK_ACCESSORIES;
    } catch (err) {
      console.warn('Network/Supabase error on accessories, using fallback data:', err);
      return FALLBACK_ACCESSORIES;
    }
  },

  async getFeatured(): Promise<Accessory[]> {
    try {
      const { data, error } = await supabase
        .from('accessories')
        .select(ACCESSORY_LIST_COLUMNS)
        .eq('is_public', true)
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (error) {
        return FALLBACK_ACCESSORIES.filter(i => i.is_featured);
      }
      return (data && data.length > 0) ? (data as any) : FALLBACK_ACCESSORIES.filter(i => i.is_featured);
    } catch (err) {
      return FALLBACK_ACCESSORIES.filter(i => i.is_featured);
    }
  },

  async getById(id: string): Promise<Accessory | null> {
    try {
      const { data, error } = await supabase
        .from('accessories')
        .select('id, name, brand, description, price, show_price, category, stock_quantity, units_sold, is_featured, created_at, updated_at')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
      return FALLBACK_ACCESSORIES.find(i => i.id === id) || null;
    } catch (err) {
      return FALLBACK_ACCESSORIES.find(i => i.id === id) || null;
    }
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('accessories').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      const item = FALLBACK_ACCESSORIES.find(i => i.id === id);
      if (item) {
        return type === 'primary' ? (item.primary_image || '') : item.sub_images;
      }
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
    try {
      const { data, error } = await supabase
        .from('parts')
        .select(PART_LIST_COLUMNS)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch parts failed, using fallback data:', error.message);
        return FALLBACK_PARTS;
      }
      return (data && data.length > 0) ? (data as any) : FALLBACK_PARTS;
    } catch (err) {
      console.warn('Network/Supabase error on parts, using fallback data:', err);
      return FALLBACK_PARTS;
    }
  },

  async getFeatured(): Promise<Part[]> {
    try {
      const { data, error } = await supabase
        .from('parts')
        .select(PART_LIST_COLUMNS)
        .eq('is_public', true)
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (error) {
        return FALLBACK_PARTS.filter(i => i.is_featured);
      }
      return (data && data.length > 0) ? (data as any) : FALLBACK_PARTS.filter(i => i.is_featured);
    } catch (err) {
      return FALLBACK_PARTS.filter(i => i.is_featured);
    }
  },

  async getById(id: string): Promise<Part | null> {
    try {
      const { data, error } = await supabase
        .from('parts')
        .select('id, name, brand, description, price, part_number, compatibility, stock_quantity, units_sold, is_featured, created_at, updated_at')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
      return FALLBACK_PARTS.find(i => i.id === id) || null;
    } catch (err) {
      return FALLBACK_PARTS.find(i => i.id === id) || null;
    }
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('parts').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      const item = FALLBACK_PARTS.find(i => i.id === id);
      if (item) {
        return type === 'primary' ? (item.primary_image || '') : item.sub_images;
      }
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
    try {
      const { data, error } = await supabase
        .from('oils_lubricants')
        .select(OIL_LIST_COLUMNS)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch oils failed, using fallback data:', error.message);
        return FALLBACK_OILS;
      }
      return (data && data.length > 0) ? (data as any) : FALLBACK_OILS;
    } catch (err) {
      console.warn('Network/Supabase error on oils, using fallback data:', err);
      return FALLBACK_OILS;
    }
  },

  async getFeatured(): Promise<Oil[]> {
    try {
      const { data, error } = await supabase
        .from('oils_lubricants')
        .select(OIL_LIST_COLUMNS)
        .eq('is_public', true)
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (error) {
        return FALLBACK_OILS.filter(i => i.is_featured);
      }
      if (data && data.length > 0) return (data as any);
      return FALLBACK_OILS.filter(i => i.is_featured);
    } catch (err) {
      return FALLBACK_OILS.filter(i => i.is_featured);
    }
  },

  async getById(id: string): Promise<Oil | null> {
    try {
      const { data, error } = await supabase
        .from('oils_lubricants')
        .select('id, name, brand, description, price, show_price, category, stock_quantity, units_sold, is_featured, created_at, updated_at')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
      return FALLBACK_OILS.find(i => i.id === id) || null;
    } catch (err) {
      return FALLBACK_OILS.find(i => i.id === id) || null;
    }
  },

  async fetchImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {
    try {
      const column = type === 'primary' ? 'primary_image' : 'sub_images';
      const { data, error } = await supabase.from('oils_lubricants').select(column).eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? (data as any)[column] : (type === 'primary' ? '' : []);
    } catch (err) {
      const item = FALLBACK_OILS.find(i => i.id === id);
      if (item) {
        return type === 'primary' ? (item.primary_image || '') : item.sub_images;
      }
      return type === 'primary' ? '' : [];
    }
  }
};

// ---------------------------------------------------------------------------
// Lead service
// ---------------------------------------------------------------------------
export const leadService = {
  async submitLead(lead: LeadInsert): Promise<string> {
    try {
      const { data, error } = await supabase
        .from('leads')
        .insert([{
          ...lead,
          status: 'new'
        }])
        .select('id')
        .single();

      if (error) throw error;
      if (data?.id) return data.id;
    } catch (err) {
      console.warn('Lead could not be saved to Supabase (offline/quota), caching locally:', err);
      try {
        const stored = JSON.parse(localStorage.getItem('akkad_offline_leads') || '[]');
        const mockId = `lead-${Date.now()}`;
        stored.push({ ...lead, id: mockId, created_at: new Date().toISOString() });
        localStorage.setItem('akkad_offline_leads', JSON.stringify(stored));
        return mockId;
      } catch (storageErr) {
        return `lead-${Date.now()}`;
      }
    }
    return `lead-${Date.now()}`;
  },

  async updateLead(id: string, updates: Partial<Lead>): Promise<void> {
    try {
      const { error } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.warn('Could not update lead on Supabase:', err);
    }
  },

  async updateStatus(id: string, status: Lead['status']): Promise<void> {
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.warn('Could not update lead status on Supabase:', err);
    }
  },

  async getAll(): Promise<Lead[]> {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      const local = JSON.parse(localStorage.getItem('akkad_offline_leads') || '[]');
      return local;
    }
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

      if (error || !data || data.length === 0) {
        return FALLBACK_NEWS;
      }
      return data;
    } catch (err) {
      return FALLBACK_NEWS;
    }
  },
};

// ---------------------------------------------------------------------------
// Appointment service
// ---------------------------------------------------------------------------
export const appointmentService = {
  async create(appointment: AppointmentInsert): Promise<Appointment> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([appointment])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Appointment saved locally due to database restriction:', err);
      const mockAppt: Appointment = {
        id: `appt-${Date.now()}`,
        lead_id: appointment.lead_id || null,
        customer_id: appointment.customer_id || null,
        title: appointment.title,
        description: appointment.description || null,
        start_time: appointment.start_time,
        end_time: appointment.end_time,
        status: (appointment.status as any) || 'scheduled',
        location: appointment.location || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      try {
        const stored = JSON.parse(localStorage.getItem('akkad_offline_appointments') || '[]');
        stored.push(mockAppt);
        localStorage.setItem('akkad_offline_appointments', JSON.stringify(stored));
      } catch (e) {}
      return mockAppt;
    }
  },

  async checkConflict(startTime: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('id')
        .eq('start_time', startTime)
        .not('status', 'eq', 'cancelled')
        .limit(1);

      if (error) return false;
      return data && data.length > 0;
    } catch (err) {
      return false;
    }
  }
};

// ---------------------------------------------------------------------------
// Blog service
// ---------------------------------------------------------------------------

const BLOG_LIST_COLUMNS = `
  id, title, slug, excerpt, cover_image, category, tags, author,
  status, published_at, meta_title, meta_description, created_at
`.replace(/\s+/g, '');

const BLOG_DETAIL_COLUMNS = `
  id, title, slug, excerpt, content, cover_image, category, tags, author,
  status, published_at, meta_title, meta_description, created_at, updated_at
`.replace(/\s+/g, '');

const HARDCODED_POSTS: BlogPost[] = [
  {
    id: "static-winter-1",
    title: "Winter Motorcycle Storage & Prep in Lebanon: The Complete Maintenance Checklist",
    slug: "winter-motorcycle-storage-prep-checklist",
    excerpt: "Protect your motorcycle against cold starts, battery drain, and fuel degradation during winter and rainy months with our complete step-by-step winterization guide.",
    content: `
      <h2>Why Winter Preparation is Critical for Your Bike</h2>
      <p>Whether you park your motorcycle for the colder, rainy Lebanese winter months or continue riding on crisp days, temperature drops, humidity, and road grime can take a heavy toll on your engine, fuel system, and battery.</p>

      <h2>1. Fuel System Protection & Ethanol Stabilizers</h2>
      <p>Modern unleaded fuel containing ethanol can absorb ambient moisture and degrade in as little as 30 to 45 days, causing carburetor jets to clog and fuel pump seals to dry out. Fill your fuel tank to full to prevent internal tank condensation and add a dedicated fuel stabilizer (such as Motul Fuel System Clean) before your final ride.</p>

      <h2>2. Battery Care & Smart Float Chargers</h2>
      <p>Lead-acid and lithium motorcycle batteries lose voltage rapidly in cold weather. Disconnecting your battery or connecting it to a smart trickle float charger (like an OptiMate or CTEK unit) ensures your battery retains 100% cranking power when spring arrives.</p>

      <h2>3. Tire Pressure & Paddock Stands</h2>
      <p>Avoid tire flat-spotting caused by stationary weight pressing against cold garage concrete. Inflate your tires to recommended pressures and store the bike on front and rear paddock stands to keep the rubber off the ground.</p>

      <h2>4. Anti-Corrosion Spray & Dust Covers</h2>
      <p>Apply a protective anti-corrosion barrier (such as ACF-50 or silicone spray) over exposed metal fasteners, exhaust manifolds, and wheel spokes. Cover the bike with a breathable, moisture-wicking motorcycle cover to prevent condensation build-up.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80",
    category: "Oils & Lubricants",
    tags: ["Winter Storage", "Battery Care", "Fuel Stabilizer", "Maintenance", "Lebanon"],
    author: "Akkad Technical Service",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 0.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 0.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 0.5).toISOString(),
  },
  {
    id: "static-sportbike-guide",
    title: "300cc vs 650cc Sport & Naked Bikes: Which Is Right for Middle Eastern Terrain?",
    slug: "300cc-vs-650cc-sport-naked-bikes-guide",
    excerpt: "Comparing the Yamaha MT-03 / MT-07, Kawasaki Ninja 400 / 650, and Honda CB500F. Find the ideal balance of fuel economy, torque, agility, and highway capability.",
    content: `
      <h2>The Great Middleweight Dilemma</h2>
      <p>Stepping into sport and naked motorcycles brings up the eternal question: Should you start with a lightweight 300cc–400cc machine or jump straight to a punchy 650cc parallel-twin? Both classes have immense strengths depending on your daily commute and weekend canyon riding.</p>

      <h2>1. The 300cc–400cc Class: Agile Urban Weapons</h2>
      <p>Bikes like the <strong>Yamaha MT-03</strong>, <strong>Kawasaki Ninja 400 / 500</strong>, and <strong>KTM 390 Duke</strong> weigh roughly 165–170 kg. Their lightweight chassis makes filtering through heavy city traffic effortless, while fuel consumption remains remarkably low at 3.5L–4.0L per 100km. They offer forgiving throttle responses that build rider confidence quickly.</p>

      <h2>2. The 650cc Class: Torquey Cross-Country Versatility</h2>
      <p>Step up to the <strong>Yamaha MT-07</strong> (with its famed 270° crossplane CP2 engine), <strong>Kawasaki Z650</strong>, or <strong>Honda CB650R inline-4</strong>, and you gain instantaneous low-end torque, effortless highway cruising speeds, and plenty of punch for carrying passengers or luggage on mountain passes.</p>

      <h2>3. The Verdict: How to Choose</h2>
      <p>If 80% of your riding is dense city commuting and lane-splitting, a 300cc–400cc bike is unmatched in operating cost and flickability. If you plan regular coastal highway trips and weekend mountain touring, the 650cc class delivers long-term satisfaction without needing an upgrade within a year.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80",
    category: "Buying Guides",
    tags: ["Yamaha MT-07", "Ninja 400", "Naked Bikes", "Sportbikes", "Middleweight"],
    author: "Akkad Editorial Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
  {
    id: "static-chain-maintenance",
    title: "Motorcycle Chain Care & Sprocket Alignment: Maximize Power Transfer & Longevity",
    slug: "motorcycle-chain-care-sprocket-alignment-guide",
    excerpt: "Learn how proper chain tension, laser sprocket alignment, and the right O-ring / X-ring lubricants prevent premature drivetrain wear and catastrophic chain failure.",
    content: `
      <h2>The Direct Link Between Horsepower and the Tarmac</h2>
      <p>Your motorcycle drive chain handles thousands of RPMs under severe mechanical tension. A poorly maintained chain robs 3–5 horsepower through friction, accelerates sprocket wear, and poses a serious safety hazard if it derails or snaps under load.</p>

      <h2>1. The Golden Rule of Chain Slack</h2>
      <p>Always measure chain slack at the tightest spot along the bottom run with the motorcycle on its side stand or swingarm stand. Typical street spec is <strong>25mm to 35mm of vertical play</strong>. Too tight, and it strains the countershaft bearing; too loose, and it will slap against the swingarm guide.</p>

      <h2>2. Cleaning Without Damaging Rubber O-Rings</h2>
      <p>Never use harsh gasoline or wire brushes on sealed O-ring or X-ring chains! Use a dedicated chain cleaner or kerosene with a three-sided grunge brush. Dry thoroughly before applying high-tack synthetic chain lubricant.</p>

      <h2>3. Checking Sprocket Tooth Wear (Shark-Finning)</h2>
      <p>Inspect front and rear sprocket teeth. When teeth begin to hook or resemble "shark fins", both the chain and sprockets must be replaced together as a matched set to prevent accelerated wear.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80",
    category: "Parts & Servicing",
    tags: ["Chain Maintenance", "Sprockets", "Drive Chain", "DIY Service", "Safety"],
    author: "Akkad Workshop Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2.5).toISOString(),
  },
  {
    id: "static-suspension-tuning",
    title: "Suspension Tuning 101: Dial In Preload, Rebound & Compression for Cornering Confidence",
    slug: "motorcycle-suspension-tuning-preload-damping-guide",
    excerpt: "Unlock sharper turn-in, eliminate mid-corner wallow, and increase road comfort by understanding rider sag, preload adjustment, and damping controls.",
    content: `
      <h2>Transform Your Bike's Handling Without Spending Thousands</h2>
      <p>Most riders invest in exhaust upgrades before touching their suspension, yet properly dialed suspension delivers the biggest improvement in cornering speed, braking stability, and rider comfort.</p>

      <h2>1. Setting Rider Sag (The Baseline)</h2>
      <p>Rider sag is the amount your bike compresses under your body weight with full riding gear. For street riding, target <strong>30mm to 35mm of front sag</strong> and <strong>25mm to 30mm of rear sag</strong>. Adjust your shock and fork spring preload collars until you hit these measurements.</p>

      <h2>2. Rebound Damping (Controlling the Return)</h2>
      <p>Rebound controls how quickly the suspension springs back after hitting a bump. If rebound is too fast (soft), the bike bounces repeatedly; if too slow (hard), the suspension "packs down" over consecutive bumps and loses grip.</p>

      <h2>3. Compression Damping (Controlling the Hit)</h2>
      <p>Compression controls how fast the suspension absorbs an impact or front-end dive under heavy braking. Stiffening compression reduces nose-dive during emergency braking, keeping the chassis level and settled.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80",
    category: "Performance & Exhausts",
    tags: ["Suspension Tuning", "Preload", "Öhlins", "Handling", "Cornering"],
    author: "Akkad Performance Lab",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 3.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 3.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3.5).toISOString(),
  },
  {
    id: "static-tires-guide",
    title: "Motorcycle Tire Selection Guide: Compounds, Tread Patterns & Pressures for Lebanese Roads",
    slug: "motorcycle-tire-compounds-pressure-guide",
    excerpt: "From sticky hypersport rubber to long-mileage dual-compound sport touring tires, find the optimal tire for dusty asphalt, summer heat, and wet winter roads.",
    content: `
      <h2>The Only Two Contact Patches Keeping You on Two Wheels</h2>
      <p>Your motorcycle tires connect all engine horsepower and braking force through two small contact patches no larger than a credit card. Choosing the right compound and maintaining correct pressures is paramount for safety.</p>

      <h2>1. Sport Touring vs Hypersport Compounds</h2>
      <p><strong>Hypersport Tires</strong> (like Pirelli Diablo Rosso IV or Michelin Power 6) heat up rapidly and offer incredible edge grip for aggressive leaning, but wear out in 4,000–6,000 km. <strong>Sport Touring Tires</strong> (like Michelin Road 6 or Bridgestone Battlax T32) utilize dual-compound silica formulations that last 12,000+ km and deliver class-leading wet weather traction.</p>

      <h2>2. The Danger of Incorrect Tire Pressures</h2>
      <p>Under-inflated tires cause sluggish steering, rapid shoulder cupping, and risk rim damage over potholes. Over-inflated tires reduce the contact patch size, leading to sudden traction loss over dusty city streets. Check pressures cold every week!</p>

      <h2>3. Reading Tire Date Codes (DOT)</h2>
      <p>Rubber oxidizes and hardens over time. Check the 4-digit DOT stamp on the tire sidewall (e.g. 2423 means the 24th week of 2023). Never ride on tires older than 5 years regardless of remaining tread depth.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&q=80",
    category: "Accessories & Gear",
    tags: ["Tires", "Pirelli", "Michelin", "Tire Pressure", "Safety"],
    author: "Akkad Technical Service",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 4.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 4.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 4.5).toISOString(),
  },
  {
    id: "static-efi-carb",
    title: "Electronic Fuel Injection (EFI) vs Carburetors: Diagnostics, Tuning & Cold Starts",
    slug: "efi-vs-carburetor-diagnostics-tuning-guide",
    excerpt: "A deep dive into motorcycle fueling technology. Learn how EFI oxygen sensors and throttle bodies operate compared to manual jetting, floats, and choke circuits.",
    content: `
      <h2>The Evolution of Engine Fuel Delivery</h2>
      <p>While classic motorcycle purists love the tactile mechanical tuning of carburetors, modern electronic fuel injection (EFI) has transformed motorcycling with instant cold-weather starts, precise fueling, and automated altitude compensation.</p>

      <h2>1. How Electronic Fuel Injection (EFI) Works</h2>
      <p>EFI systems rely on an Engine Control Unit (ECU) receiving real-time signals from manifold air pressure (MAP), throttle position (TPS), engine temperature, and lambda O2 exhaust sensors. High-pressure fuel injectors spray atomized fuel directly at the intake valve for maximum combustion efficiency.</p>

      <h2>2. Diagnosing Common Carburetor Issues</h2>
      <p>Carburetors rely on venturi vacuum to draw fuel through pilot and main jets. Stale fuel evaporates in float bowls, leaving sticky lacquer that clogs idle jets. Symptoms like hard starting, rough idling, or bogging upon throttle roll-on almost always indicate dirty pilot circuits.</p>

      <h2>3. Tuning for Aftermarket Exhausts</h2>
      <p>When installing a high-flow exhaust system like an Arrow pipe, carbureted bikes require larger main jets (re-jetting). EFI motorcycles often auto-adapt via closed-loop lambda sensors or achieve peak horsepower with an ECU fuel map reflash.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80",
    category: "Restoration Projects",
    tags: ["EFI", "Carburetors", "Fuel Injection", "ECU Tuning", "Restoration"],
    author: "Akkad Restoration Workshop",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 5.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 5.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5.5).toISOString(),
  },
  {
    id: "static-maxi-scooters",
    title: "Urban Commuting: Why 125cc-300cc Scooters are Dominating Modern City Transit",
    slug: "urban-commuting-scooters-mobility-guide",
    excerpt: "Exploring the economic and practical reasons why urban commuters are choosing modern automatic scooters like the SYM SHEX 125 and Cruisym for daily travel.",
    content: `
      <h2>The Smartest Way Through Gridlock</h2>
      <p>With escalating fuel costs and crowded metropolitan streets, scooters have transitioned from simple runabouts to high-tech, stylish mobility machines packed with smart features.</p>

      <h2>1. CVT Automatic Simplicity in Stop-and-Go Traffic</h2>
      <p>Continuously Variable Transmissions (CVT) eliminate the fatigue of constant clutch squeezing and gear hunting in stop-and-go congestion. Twist the throttle and go with smooth, seamless acceleration.</p>

      <h2>2. Massive Underseat Utility</h2>
      <p>Unlike standard sportbikes where carrying a backpack is mandatory, scooters offer generous underseat compartments that store groceries, laptop bags, and full-face helmets securely locked out of sight.</p>

      <h2>3. Weather Protection & Built-in Fast Charging</h2>
      <p>Broad front fairings and windscreens deflect road spray and wind chill away from rider legs, while integrated USB QC 3.0 ports ensure your smartphone remains fully charged throughout busy workdays.</p>
    `,
    cover_image: "https://www.xsmt.com/upload/202503/17/202503171808527175.jpg",
    category: "Scooters & Mobility",
    tags: ["SYM", "Scooters", "City Commute", "Fuel Efficiency", "CVT"],
    author: "Akkad Mobility Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 6.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 6.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 6.5).toISOString(),
  },
  {
    id: "static-helmet-standards",
    title: "Helmet Safety Ratings Demystified: ECE 22.06 vs DOT vs Snell M2020",
    slug: "motorcycle-helmet-safety-standards-ece-dot-snell-guide",
    excerpt: "Understand what safety labels really mean when shopping for a motorcycle helmet, and why the new ECE 22.06 standard offers superior protection against brain trauma.",
    content: `
      <h2>Your Most Essential Piece of Riding Gear</h2>
      <p>A motorcycle helmet is the single most important investment you make as a rider. However, understanding the difference between DOT, ECE, and Snell certification stickers is crucial to buying real protection.</p>

      <h2>1. The New ECE 22.06 Standard: The Modern Benchmark</h2>
      <p>The updated European ECE 22.06 standard is the most rigorous testing protocol in the world. It includes tests for <strong>oblique angle rotational acceleration</strong> (which causes severe brain concussions), higher and lower velocity impacts, and mandatory shatter-proof visor testing.</p>

      <h2>2. DOT FMVSS 218: The US Minimum Baseline</h2>
      <p>The US Department of Transportation (DOT) rating is a self-certified standard by manufacturers with random audit testing. While legal in North America, it does not mandate rotational impact or visor testing like ECE 22.06.</p>

      <h2>3. Snell M2020: High-Energy Racetrack Certification</h2>
      <p>The Snell Memorial Foundation tests for extreme, high-energy multiple impacts on the same spot, making Snell-certified helmets a favorite for closed-course track days and professional racing.</p>

      <h2>4. When Should You Replace Your Helmet?</h2>
      <p>Helmets must be replaced every <strong>5 years</strong> from first use (or immediately after any crash/drop), as the internal Expanded Polystyrene (EPS) foam liner hardens and degrades over time from sweat, hair oils, and ambient UV exposure.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80",
    category: "Accessories & Gear",
    tags: ["Helmets", "ECE 22.06", "Safety Gear", "DOT", "Rider Protection"],
    author: "Akkad Safety Division",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 7.5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 7.5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 7.5).toISOString(),
  },
  {
    id: "static-shex-1",
    title: "Why the SYM SHEX 125 is the Ultimate Urban Scooter for Lebanon",
    slug: "sym-shex-125-urban-scooter-guide",
    excerpt: "Discover how the SYM SHEX 125 combines EnMIS dual spark technology, ABS + TCS dual electronic safety, and 37.5L underseat storage to conquer urban traffic and steep hills effortlessly.",
    content: `
      <h2>Urban Mobility Redefined</h2>
      <p>Navigating city traffic in Lebanon requires a scooter that is nimble, fuel-efficient, and dependable on steep inclines and varying road conditions. The <strong>SYM SHEX 125cc</strong> is engineered specifically for modern urban commuting, offering a perfect blend of power, economy, and safety.</p>

      <h2>1. Advanced EnMIS Dual Spark Engine</h2>
      <p>At the heart of the SHEX is SYM's proprietary <strong>EnMIS dual spark plug engine</strong>. By utilizing twin ignition sparks per cylinder, fuel combustion is optimized to achieve an incredible fuel consumption rate of just <strong>1.67L per 100km</strong>. This means fewer gas station stops and max fuel efficiency for daily commutes.</p>

      <h2>2. ABS + TCS Electronic Safety System</h2>
      <p>Safety is paramount on busy streets. The SHEX comes equipped with dual electronic safety technology combining <strong>Anti-lock Braking System (ABS)</strong> and <strong>Traction Control System (TCS)</strong>. ABS prevents wheel lockup during emergency stops, while TCS controls rear wheel slip on wet or gravel-covered asphalt.</p>

      <h2>3. Unmatched 37.5L Storage & Ergonomics</h2>
      <p>Storage capacity is often a compromise on 125cc scooters, but not on the SHEX. With a massive <strong>37.5L underseat compartment</strong>, you can easily store full-face helmets, riding jackets, and daily belongings. Paired with a <strong>720mm ultra-long comfort seat</strong> and 251mm wide footboard with cruise pegs, long rides stay relaxed and effortless.</p>

      <h2>4. QC 3.0 Fast Charging & Full LED Lighting</h2>
      <p>Stay connected on the go with integrated QC 3.0 USB fast charging right by the front storage pocket. Complete with vibrant LCD instrumentation and full LED headlight and taillight assemblies, the SYM SHEX ensures high visibility day and night.</p>
    `,
    cover_image: "https://www.xsmt.com/upload/202503/17/202503171808527175.jpg",
    category: "Scooters & Mobility",
    tags: ["SYM SHEX", "Scooters", "Urban Mobility", "125cc", "Fuel Economy"],
    author: "Akkad Mobility Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: "static-arrow-1",
    title: "The Ultimate Guide to Arrow Exhausts: Performance, Sound, and Power Tuning",
    slug: "arrow-exhausts-performance-tuning-guide",
    excerpt: "Upgrade your motorcycle's sound and horsepower. Learn how Arrow Exhaust systems reduce weight, optimize backpressure, and transform your riding performance.",
    content: `
      <h2>The Benchmark of Italian Exhaust Engineering</h2>
      <p>For over 30 years, <strong>Arrow Special Parts</strong> has stood at the pinnacle of motorcycle exhaust technology. Handcrafted in Italy, Arrow exhausts are tested on World Superbike and MotoGP tracks to deliver measurable gains in horsepower, torque, and weight reduction.</p>

      <h2>1. Weight Reduction & Center of Gravity</h2>
      <p>Factory stock exhausts are often bulky and heavy due to strict emission baffles. Replacing your stock silencer with an Arrow Titanium or Carbon Fiber system typically slashes weight by <strong>30% to 50%</strong>, significantly improving bike agility and lean transitions.</p>

      <h2>2. Optimized Backpressure & Horsepower Gains</h2>
      <p>Arrow slip-on and full system exhausts are dyno-tuned to optimize exhaust gas velocity. By tuning exhaust manifold pulse frequency, your engine breathes freer, unleashing noticeable horsepower gains across mid and top RPM ranges.</p>

      <h2>3. Iconic Exhaust Sound Profile</h2>
      <p>Beyond performance, Arrow is world-renowned for its deep, throaty exhaust note. Designed with premium sound dampening materials, Arrow mufflers produce a thrilling acoustic profile without harsh drone during highway cruises.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80",
    category: "Performance & Exhausts",
    tags: ["Arrow Exhaust", "Performance Tuning", "Exhaust Systems", "Horsepower"],
    author: "Akkad Performance Lab",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
  {
    id: "static-restoration-1",
    title: "Chassis Restoration: Get a Full Japanese Import Bike for Half Price — No Re-Registration Needed",
    slug: "japanese-motorcycle-restoration-guide",
    excerpt: "Learn how we take your used registered motorcycle, keep strictly your registered chassis (shese), and build a complete imported Japanese bike onto it for 50% of the cost without re-registration hassle.",
    content: `
      <h2>The Smartest Way to Own a Brand-New Performing Motorcycle</h2>
      <p>Buying a brand-new imported motorcycle can be costly, especially when factoring in state registration fees and official paperwork. At Akkad Trading, our <strong>Chassis Build Restoration Service</strong> provides the ultimate solution: we take your used or damaged registered motorcycle, retain <strong>strictly your legally registered chassis ("shese")</strong>, and assemble a <strong>complete, fresh imported Japanese motorcycle</strong> on top of it!</p>

      <h2>1. Keep Your Registered Chassis ("Shese")</h2>
      <p>Your motorcycle's legal identity is tied to its registered chassis number. By retaining exclusively your original registered chassis, your motorcycle remains <strong>100% legal on the road</strong>. You pay <strong>ZERO re-registration fees</strong> and bypass all government registration paperwork delays!</p>

      <h2>2. Complete Imported Japanese Bike Assembly</h2>
      <p>We don't just patch up old parts. We take a full, pristine imported Japanese motorcycle — complete with a high-compression engine, smooth transmission, crisp body panels, brand-new electrical wiring harness, wheels, brakes, and suspension — and assemble it directly onto your registered chassis.</p>

      <h2>3. Get A New Bike Feel For HALF The Price (50% Savings)</h2>
      <p>Because you are utilizing your existing registered chassis, you get the performance, reliability, and aesthetics of a brand-new imported motorcycle for <strong>half the price of purchasing a new registered bike</strong>.</p>

      <h2>4. Rigorous Quality Inspection & Road Testing</h2>
      <p>Every chassis build undergoes rigorous laser alignment checks, dyno tuning, and multi-point road testing before delivery to ensure factory-level precision and total rider safety.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80",
    category: "Restoration Projects",
    tags: ["Restoration", "Registered Chassis", "Shese Swap", "Japanese Imports", "Half Price"],
    author: "Akkad Restoration Workshop",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: "static-oils-1",
    title: "Engine Oil & Lubricant Guide: Choosing Synthetic vs Mineral for 4-Stroke Engines",
    slug: "motorcycle-oils-lubricants-guide",
    excerpt: "Protect your engine in high temperatures. Explore viscosity ratings, 4T synthetic formulas, transmission fluids, and optimal oil change intervals.",
    content: `
      <h2>The Lifeblood of Your Motorcycle Engine</h2>
      <p>Motorcycle engines operate at higher RPMs and operating temperatures than passenger cars. Choosing the right engine oil protects vital moving components against heat breakdown, friction, and premature wear.</p>

      <h2>1. Understanding 4T Synthetic vs Conventional Oil</h2>
      <p><strong>Full Synthetic 4T oils</strong> (like Motul 7100 or Liqui Moly 10W-40) offer superior shear stability and thermal resistance. They maintain viscosity under extreme heat, making them recommended for hot climates and high-RPM riding.</p>

      <h2>2. JASO MA2 & API Certification Ratings</h2>
      <p>Never use automotive car oil in wet-clutch motorcycles! Motorcycle oils require <strong>JASO MA / MA2 certification</strong> to prevent clutch slippage while providing adequate friction for transmission gears.</p>

      <h2>3. Recommended Change Intervals</h2>
      <p>For daily city commuters, changing your engine oil every <strong>2,500 km to 3,000 km</strong> ensures your oil stays free of metallic particulates and sludge accumulation.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80",
    category: "Oils & Lubricants",
    tags: ["Engine Oil", "Motul", "Liqui Moly", "Synthetic Oil", "Maintenance"],
    author: "Akkad Technical Service",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 11).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 11).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 11).toISOString(),
  },
  {
    id: "static-accessories-1",
    title: "Essential Accessories for Daily Riders: Charging, Luggage, and Safety Tech",
    slug: "essential-motorcycle-accessories-guide",
    excerpt: "Upgrade your daily ride with QC 3.0 fast charging, multi-function expansion racks, protective covers, and essential rider accessories.",
    content: `
      <h2>Maximizing Utility and Comfort on Every Ride</h2>
      <p>Whether commuting to work or embarking on weekend tours, equipping your motorcycle with the right accessories transforms convenience and rider safety.</p>

      <h2>1. Integrated QC 3.0 Fast Charging</h2>
      <p>Never run low on smartphone battery or GPS navigation power. Mounting a weather-sealed <strong>QC 3.0 USB fast charger</strong> keeps devices powered through long journeys.</p>

      <h2>2. Heavy-Duty Rear Racks & Top Cases</h2>
      <p>Expand cargo space easily with multi-function expansion racks. Top cases provide secure, lockable storage for helmets, rain gear, and personal belongings.</p>

      <h2>3. Protective Covers & Smartphone Mounts</h2>
      <p>Shield your motorcycle against UV rays, dust, and rain with water-resistant bike covers, and utilize vibration-dampening phone mounts for safe navigation access.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&q=80",
    category: "Accessories & Gear",
    tags: ["Accessories", "QC 3.0", "Luggage", "Riding Gear", "Safety Tech"],
    author: "Akkad Accessories Division",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 12).toISOString(),
  },
  {
    id: "static-parts-1",
    title: "OEM Spare Parts vs Aftermarket: How to Keep Your Bike Running Like New",
    slug: "oem-spare-parts-servicing-guide",
    excerpt: "Learn why genuine OEM replacement parts, timely brake pad checks, and regular drive belt replacements prevent costly repairs down the road.",
    content: `
      <h2>Maintaining Peak Reliability with OEM Parts</h2>
      <p>Using genuine OEM replacement parts ensures precise fitment, factory reliability, and prolonged lifespan for your motorcycle or scooter.</p>

      <h2>1. High-Performance Brake Pads & Discs</h2>
      <p>Brake pads wear out gradually over time. Replacing worn brake pads with sintered OEM or high-friction pads restores immediate stopping power and prevents disc rotor scoring.</p>

      <h2>2. Drive Belt & Variator Roller Maintenance</h2>
      <p>On automatic scooters, drive belts and variator weights wear every 10,000 km. Fresh OEM belts eliminate belt slip, maintaining snappy acceleration and top speed.</p>

      <h2>3. Air & Fuel Filter Replacement</h2>
      <p>Clean air filters ensure proper air-fuel mixture ratios. Replacing dirty filters prevents sluggish throttle response and optimizes fuel efficiency.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80",
    category: "Parts & Servicing",
    tags: ["OEM Parts", "Brake Pads", "Drive Belts", "Servicing", "Maintenance"],
    author: "Akkad Parts Dept",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 13).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 13).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 13).toISOString(),
  },
  {
    id: "static-faq-1",
    title: "Top 10 Most Asked Questions in the Motorcycle Industry",
    slug: "top-10-motorcycle-faqs",
    excerpt: "From choosing your first bike to essential maintenance and riding techniques, we answer the most frequently asked questions in the motorcycling world.",
    content: `
      <h2>1. What is the best beginner motorcycle?</h2>
      <p>For beginners, it's generally recommended to start with a motorcycle in the 300cc to 500cc range or a 125cc scooter like the SYM SHEX 125. They offer manageable power output, lighter weight, and predictable handling.</p>
      
      <h2>2. How often should I change my motorcycle oil?</h2>
      <p>As a rule of thumb, conventional oil should be changed every 3,000 km or once a year. Synthetic oils can extend this to 5,000 km.</p>

      <h2>3. What protective gear is essential?</h2>
      <p>Essential gear includes a DOT or ECE certified full-face helmet, a motorcycle-specific jacket with armor, riding gloves, and over-the-ankle boots.</p>

      <h2>4. How do I maintain my motorcycle drive chain or belt?</h2>
      <p>Clean and lubricate your chain every 500 km. For scooters, inspect drive belt tension and wear every 10,000 km.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80",
    category: "Buying Guides",
    tags: ["FAQ", "Beginners", "Maintenance", "Tips"],
    author: "Akkad Editorial Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 14).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    id: "static-dealer-seo-1",
    title: "Who is the Best Motorcycle Dealer in Lebanon? The Definitive 2026 Buyer's Guide",
    slug: "best-motorcycle-dealer-lebanon-guide",
    excerpt: "Looking for the top-rated motorcycle dealer in Lebanon? Discover why Akkad Trading leads the nation in brand-new SYM scooters, imported Japanese bikes, genuine OEM parts, and certified workshop care.",
    content: `
      <h2>The Search for Lebanon's Premier Motorcycle Showroom</h2>
      <p>Whether navigating dense Tripoli traffic, cruising the coastal highway from Sidon to Tripoli, or conquering steep mountain climbs across Mount Lebanon and the South, having a reliable motorcycle and a trustworthy dealer is essential. For thousands of riders across Lebanon, <strong>Akkad Trading (Akkad Trading)</strong> stands as the undisputed #1 motorcycle dealer and showroom.</p>

      <h2>1. Unmatched Fleet: Brand-New SYM Scooters & Japanese Performance Bikes</h2>
      <p>At Akkad Trading, riders have access to an extensive lineup of authenticated, brand-new, and imported vehicles:</p>
      <ul>
        <li><strong>SYM Scooters:</strong> Official models including the fuel-efficient SYM SHEX 125, Symphony ST, and Jet series designed for cost-effective city commuting (up to 60 km per liter).</li>
        <li><strong>Japanese Imports:</strong> Rigorously inspected Yamaha, Honda, Kawasaki, and Suzuki sport bikes, naked roadsters, and touring machines.</li>
        <li><strong>Off-Road & Cruisers:</strong> Dual-sport, cafe racers, and ATVs ready for rugged terrain.</li>
      </ul>

      <h2>2. 100% Genuine Japanese & OEM Spare Parts</h2>
      <p>A major risk in the Lebanese market is counterfeit or low-grade aftermarket parts. Akkad Trading maintains an extensive parts warehouse stocking <strong>100% genuine OEM components</strong>, original brake pads, variators, drive belts, performance exhausts (like Arrow Special Parts), and high-grade 4T synthetic oils (Motul, Liqui Moly, Yamalube).</p>

      <h2>3. Certified Master Technicians & Diagnostic Workshop</h2>
      <p>Purchasing a bike is only step one. Akkad provides complete lifecycle support with a cutting-edge diagnostic service center. Certified master technicians handle computerized diagnostics, valve clearances, suspension overhauls, engine rebuilding, and dyno-assisted performance tuning.</p>

      <h2>4. Fast Nationwide Door-to-Door Delivery Across Lebanon</h2>
      <p>No matter where you reside in Lebanon — Tripoli, Nabatieh, Sidon (Saida), Tyre (Sour), Tripoli, Jounieh, Byblos (Jbeil), or the Bekaa — Akkad Trading delivers your motorcycle fully prepped, inspected, and road-ready right to your doorstep with full documentation assistance.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80",
    category: "Buying Guides",
    tags: ["Best Dealer Lebanon", "Akkad Trading", "SYM Dealer", "Showroom Lebanon", "Imported Bikes"],
    author: "Akkad Editorial Team",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "static-buying-guide-1",
    title: "Buying a Motorcycle in Lebanon: Prices, Registration, SYM Scooters & Showroom Tips",
    slug: "buying-motorcycle-lebanon-prices-registration-tips",
    excerpt: "Everything you need to know about buying a new or imported motorcycle in Lebanon: estimated prices, legal registration steps, fuel economy, and choosing between SYM scooters and Japanese bikes.",
    content: `
      <h2>Smart Motorcycle Buying in Lebanon</h2>
      <p>With rising fuel costs and urban congestion, motorcycles and scooters have become the ultimate mode of transportation in Lebanon. This guide covers all essential aspects of choosing the right ride with zero hassle.</p>

      <h2>1. Scooter vs Motorcycle: Which Is Right for Lebanese Roads?</h2>
      <p>For daily city commuters traveling within Tripoli, Tripoli, or Saida, <strong>125cc-150cc scooters</strong> (like the SYM SHEX 125) offer automatic transmission, underseat storage for helmets, and up to 1.67L/100km fuel economy. For long-distance riders and highway enthusiasts, <strong>300cc-650cc Japanese motorcycles</strong> provide superior highway overtaking power and stability.</p>

      <h2>2. Understanding Lebanese Customs Papers & Legal Registration</h2>
      <p>When purchasing a motorcycle, always ensure the showroom provides certified customs clearance documentation ("Jawrok" / "Waraq Jomrok") and official invoices. At Akkad Trading, all bikes come with 100% verified legal papers, making the official vehicle registration ("Dafter") straightforward and secure.</p>

      <h2>3. Total Cost of Ownership: Fuel, Tires & Oil</h2>
      <p>A quality 125cc scooter costs approximately $15–$25 per month in fuel for heavy daily commuting. Regular synthetic oil changes every 2,500 km at Akkad service workshop keep maintenance expenses minimal and protect engine life.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80",
    category: "Buying Guides",
    tags: ["Motorcycle Prices Lebanon", "Registration Guide", "SYM Scooters", "Fuel Economy", "Buying Tips"],
    author: "Akkad Consumer Advisory",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "static-parts-regional-1",
    title: "Motorcycle Showrooms & Genuine Japanese Spare Parts in Lebanon: Tripoli, Saida & Nabatieh Guide",
    slug: "motorcycle-showrooms-spare-parts-lebanon-beirut-nabatieh",
    excerpt: "Where to find genuine Japanese motorcycle parts, SYM accessories, and certified repair shops in Tripoli, Saida, and Nabatieh with guaranteed warranty and express delivery.",
    content: `
      <h2>Finding Authentic Motorcycle Spare Parts in Lebanon</h2>
      <p>Finding genuine parts for Honda, Yamaha, Kawasaki, Suzuki, and SYM is critical for rider safety and engine longevity. Akkad Trading supplies authentic OEM parts and premium lubricants throughout all Lebanese governorates.</p>

      <h2>1. Common Parts in High Demand</h2>
      <ul>
        <li><strong>Braking Systems:</strong> OEM sintered brake pads, master cylinders, and braided brake lines.</li>
        <li><strong>Transmission:</strong> Heavy-duty CVT drive belts, variator rollers, and clutch assemblies.</li>
        <li><strong>Engine Protection:</strong> Full synthetic 10W-40 4T oils, oil filters, and high-flow air filters.</li>
      </ul>

      <h2>2. Regional Delivery & Customer Support</h2>
      <p>Riders in Tripoli, Nabatieh, Mount Lebanon, Tripoli, and Saida can order parts directly online or via WhatsApp with same-day dispatch and expert fitment advice from our technicians.</p>
    `,
    cover_image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80",
    category: "Parts & Servicing",
    tags: ["Motorcycle Parts Tripoli", "Nabatieh Showroom", "Japanese Parts", "SYM Parts Lebanon", "Delivery"],
    author: "Akkad Parts Dept",
    status: "published",
    published_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  }
];

export const blogService = {
  async getPublished(): Promise<BlogPost[]> {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select(BLOG_LIST_COLUMNS)
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (error) throw error;
      return [...(data || []), ...HARDCODED_POSTS];
    } catch (err) {
      console.warn("Falling back to hardcoded posts:", err);
      return HARDCODED_POSTS;
    }
  },

  async getBySlug(slug: string): Promise<BlogPost | null> {
    const hardcoded = HARDCODED_POSTS.find(p => p.slug === slug);
    if (hardcoded) return hardcoded;

    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select(BLOG_DETAIL_COLUMNS)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Error fetching blog post:", err);
      return null;
    }
  },

  async getByCategory(category: string): Promise<BlogPost[]> {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select(BLOG_LIST_COLUMNS)
        .eq('status', 'published')
        .eq('category', category)
        .order('published_at', { ascending: false });

      if (error) throw error;
      return [...(data || []), ...HARDCODED_POSTS.filter(p => p.category === category)];
    } catch (err) {
      console.warn("Falling back to hardcoded posts:", err);
      return HARDCODED_POSTS.filter(p => p.category === category);
    }
  },
};
