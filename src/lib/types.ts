export interface AutomotiveItem {
    id: string;
    model: string;
    brand: string;
    year: number;
    engine: string;
    description: string;
    primary_image: string;
    sub_images: string[];
    specifications: Record<string, string | number | boolean>;
    features: string[];
    warranty: string;
    availability: string;
    is_featured: boolean;
    mileage: number;
    price: number;
    cost_price: number;
    sold_price: number | null;
    sold_at: string | null;
    buyer_name: string | null;
    buyer_phone: string | null;
    transmission: string | null;
    color: string | null;
    style: string | null;
    show_price: boolean;
    badge?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Accessory {
    id: string;
    name: string;
    brand: string;
    description: string | null;
    price: number;
    cost_price: number;
    category: string | null;
    primary_image: string | null;
    sub_images: string[];
    stock_quantity: number;
    units_sold: number;
    is_featured: boolean;
    show_price: boolean;
    created_at: string;
    updated_at: string;
}

export interface Part {
    id: string;
    name: string;
    brand: string;
    description: string | null;
    price: number;
    cost_price: number;
    part_number: string | null;
    compatibility: string | null;
    primary_image: string | null;
    sub_images: string[];
    stock_quantity: number;
    units_sold: number;
    is_featured: boolean;
    created_at: string;
    updated_at: string;
}

export interface Oil {
    id: string;
    name: string;
    brand: string;
    description: string | null;
    price: number;
    cost_price: number;
    category: string | null;
    primary_image: string | null;
    sub_images: string[];
    stock_quantity: number;
    units_sold: number;
    is_featured: boolean;
    show_price: boolean;
    created_at: string;
    updated_at: string;
}

export interface Lead {
    id: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    status: 'new' | 'contacted' | 'qualified' | 'closed' | 'lost';
    product_id: string | null;
    product_name: string | null;
    product_type: 'vehicle' | 'accessory' | 'part' | 'oil' | null;
    notes: string | null;
    created_at?: string;
    updated_at?: string;
}

export type LeadInsert = Omit<Lead, 'id' | 'status' | 'created_at' | 'updated_at'>;

export interface NewsItem {
    id: string;
    title: string;
    description: string;
    date: string;
    cta_text: string | null;
    cta_link: string | null;
    image_url: string | null;
    type: string;
    icon: string;
    is_active: boolean;
    display_order: number;
    created_at: string;
    updated_at: string;
}

export interface Appointment {
    id: string;
    lead_id: string | null;
    customer_id: string | null;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
    location: string | null;
    created_at: string;
    updated_at: string;
}

export type AppointmentInsert = Omit<Appointment, 'id' | 'status' | 'created_at' | 'updated_at'> & {
    status?: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
};

export interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string | null;
    cover_image: string | null;
    category: string | null;
    tags: string[] | null;
    author: string;
    status: 'draft' | 'published';
    published_at: string | null;
    meta_title: string | null;
    meta_description: string | null;
    created_at: string;
    updated_at: string;
}
