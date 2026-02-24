export interface AutomotiveItem {
    id: string;
    model: string;
    brand: string;
    year: number;
    engine: string;
    description: string;
    primary_image: string;
    sub_images: string[];
    availability: string;
    price: number;
    mileage: number;
    // Optional fields present in UI but not in key columns list
    style?: string;
    is_featured?: boolean;
    specifications?: Record<string, string>;
    features?: string[];
    warranty?: string;
    transmission?: string;
    color?: string;
    created_at?: string;
    updated_at?: string;
}

export interface Accessory {
    id: string;
    name: string;
    brand: string;
    category: string | null;
    price: number;
    primary_image: string | null;
    stock_quantity: number;
    // Optional fields
    description?: string;
    sub_images?: string[];
    is_featured?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Part {
    id: string;
    name: string;
    brand: string;
    part_number: string | null;
    compatibility: string | null;
    price: number;
    primary_image: string | null;
    // Optional fields
    description?: string;
    sub_images?: string[];
    stock_quantity?: number;
    is_featured?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Lead {
    id: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    status: 'new' | 'contacted' | 'qualified' | 'closed' | 'lost';
    product_id: string | null;
    product_name: string | null;
    product_type: 'vehicle' | 'accessory' | 'part' | null;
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
    is_active: boolean;
    created_at: string;
}
