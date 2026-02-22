import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const newAccessories = [
    {
        name: 'Apex Tech Racing Gloves',
        brand: 'Invelta Performance',
        category: 'Gloves',
        description: 'Professional-grade racing gloves with kangaroo leather palms and reinforced carbon fiber knuckle protection. Designed for maximum tactile feedback and superior protection.',
        price: 189.99,
        primary_image: '/products/gloves.png',
        sub_images: [],
        specifications: { "Material": "Kangaroo Leather", "Protection": "Carbon Fiber Knuckles", "Certification": "CE Level 2" },
        features: ['Pre-curved fingers', 'Palm sliders', 'Touchscreen compatible'],
        in_stock: true,
        is_featured: true
    },
    {
        name: 'GS-1 Carbon Full-Face Helmet',
        brand: 'Invelta Racing',
        category: 'Helmet',
        description: 'Ultra-lightweight full-face helmet constructed from 3K aerospace-grade carbon fiber. Features a multi-density EPS liner and an advanced ventilation system for track-level performance.',
        price: 699.00,
        primary_image: '/products/helmet.png',
        sub_images: [],
        specifications: { "Shell": "3K Carbon Fiber", "Weight": "1250g", "Certification": "DOT + ECE 22.06" },
        features: ['Emergency release cheek pads', 'Pinlock-ready visor', 'Anti-bacterial liner'],
        in_stock: true,
        is_featured: true
    },
    {
        name: 'Stealth V2 Racing Jacket',
        brand: 'Invelta Performance',
        category: 'Jacket',
        description: 'Sleek, all-black racing jacket crafted from premium full-grain leather. Integrated D3O armor at shoulders and elbows provides low-profile protection without sacrificing flexibility.',
        price: 549.99,
        primary_image: '/products/jacket.png',
        sub_images: [],
        specifications: { "Material": "1.3mm Full-Grain Leather", "Armor": "D3O Level 1", "Weight": "2.2kg" },
        features: ['Perforated cooling panels', 'Adjustable waist', 'Reflective accents'],
        in_stock: true,
        is_featured: true
    }
];

const newParts = [
    {
        name: 'Akrapovic Titanium Slip-On',
        brand: 'Akrapovic',
        category: 'Exhaust',
        description: 'High-performance titanium slip-on exhaust with a handcrafted carbon fiber end-cap. Provides a deep, aggressive exhaust note while significantly reducing overall weight.',
        price: 1199.99,
        primary_image: '/products/exhaust.png',
        sub_images: [],
        specifications: { "Material": "Grade 1 Titanium", "Weight Reduction": "3.2kg", "Power Gain": "+4.5 HP" },
        compatible_models: ["Yamaha R6", "Kawasaki ZX-6R", "Honda CBR600RR"],
        part_number: 'AK-T1-600',
        in_stock: true,
        is_featured: true
    },
    {
        name: 'Brembo GP4-RS Caliper Kit',
        brand: 'Brembo',
        category: 'Brake Systems',
        description: 'High-performance monoblock radial calipers finished in signature Brembo Red. Designed for superior braking power and heat dissipation during intense track sessions.',
        price: 949.00,
        primary_image: '/products/brakes.png',
        sub_images: [],
        specifications: { "Construction": "Monoblock Aluminum", "Piston Material": "Titanium", "Bore": "30/34mm" },
        compatible_models: ["Ducati Panigale V4", "BMW S1000RR", "Yamaha R1"],
        part_number: 'BR-GP4RS-RED',
        in_stock: true,
        is_featured: true
    }
];

async function seed() {
    console.log('🚀 Starting Seeding Process...');

    try {
        // Insert Accessories
        const { data: accData, error: accError } = await supabase
            .from('accessories')
            .insert(newAccessories);

        if (accError) throw accError;
        console.log('✅ Accessories added successfully');

        // Insert Parts
        const { data: partData, error: partError } = await supabase
            .from('parts')
            .insert(newParts);

        if (partError) throw partError;
        console.log('✅ Parts added successfully');

        console.log('✨ Seeding complete!');
    } catch (error) {
        console.error('❌ Error seeding data:', error);
    }
}

seed();
