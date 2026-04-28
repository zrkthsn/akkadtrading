import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYnJpcGJ3a2VyZ3pqbnVsY2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NzkxODcsImV4cCI6MjA4NzQ1NTE4N30.RENlg4o4b2RqzoyUyYIKsdQKoRo2kzOe72OnPoLokck';

const supabase = createClient(supabaseUrl, supabaseKey);

const LIST_COLUMNS = `
  id, model, brand, year, engine, style, description, specifications, features, 
  warranty, availability, is_featured, mileage, price, sold_price, sold_at, 
  cost_price, buyer_name, buyer_phone, color, transmission, created_at, updated_at
`.replace(/\s+/g, '');

async function debug() {
  console.log('Running query from getFeatured()...');
  const { data, error } = await supabase
    .from('automotive')
    .select(LIST_COLUMNS)
    .eq('is_public', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getFeatured():', error);
    if (error.message.includes('column')) {
        console.log('It seems some columns are missing!');
    }
  } else {
    console.log('Featured vehicles count:', data.length);
  }
}

debug();
