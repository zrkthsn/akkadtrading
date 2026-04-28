import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYnJpcGJ3a2VyZ3pqbnVsY2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NzkxODcsImV4cCI6MjA4NzQ1NTE4N30.RENlg4o4b2RqzoyUyYIKsdQKoRo2kzOe72OnPoLokck';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debug() {
  console.log('--- Testing automotive table ---');
  const { data, error, count } = await supabase
    .from('automotive')
    .select('*', { count: 'exact', head: true });
  
  if (error) {
    console.error('Error fetching automotive:', error);
  } else {
    console.log('Automotive count:', count);
  }

  console.log('\n--- Testing accessories table ---');
  const { data: accData, error: accError, count: accCount } = await supabase
    .from('accessories')
    .select('*', { count: 'exact', head: true });

  if (accError) {
    console.error('Error fetching accessories:', accError);
  } else {
    console.log('Accessories count:', accCount);
  }
}

debug();
