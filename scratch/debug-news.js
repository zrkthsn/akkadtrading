import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYnJpcGJ3a2VyZ3pqbnVsY2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NzkxODcsImV4cCI6MjA4NzQ1NTE4N30.RENlg4o4b2RqzoyUyYIKsdQKoRo2kzOe72OnPoLokck';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugNews() {
  console.log('--- Testing news table ---');
  const { data, error } = await supabase
    .from('news')
    .select('*');
  
  if (error) {
    console.error('Error fetching news:', error);
  } else {
    console.log('News data length:', data.length);
    console.log('News data:', JSON.stringify(data, null, 2));
  }

  console.log('\n--- Testing news table with is_active filter ---');
  const { data: activeData, error: activeError } = await supabase
    .from('news')
    .select('*')
    .eq('is_active', true);

  if (activeError) {
    console.error('Error fetching active news:', activeError);
  } else {
    console.log('Active news data length:', activeData.length);
  }
}

debugNews();
