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
