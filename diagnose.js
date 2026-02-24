import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Error: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function diagnose() {
    console.log('--- Supabase Diagnostic ---');
    console.log(`URL: ${supabaseUrl}`);

    const tables = ['automotive', 'motorcycles', 'accessories', 'parts', 'leads'];

    for (const table of tables) {
        console.log(`\nTesting table: ${table}`);
        const { data, error, count } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.log(`  Error or Table Missing: ${error.message} (Code: ${error.code})`);
        } else {
            console.log(`  Success! Count: ${count}`);

            // Try to fetch one item to see the columns
            const { data: itemData, error: itemError } = await supabase
                .from(table)
                .select('*')
                .limit(1);

            if (itemError) {
                console.error(`  Error fetching sample item from ${table}:`, itemError.message);
            } else if (itemData && itemData.length > 0) {
                console.log(`  Sample item keys: ${Object.keys(itemData[0]).join(', ')}`);
            } else {
                console.log(`  No data found in ${table}.`);
            }
        }
    }
}

diagnose();
