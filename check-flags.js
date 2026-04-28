import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYnJpcGJ3a2VyZ3pqbnVsY2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NzkxODcsImV4cCI6MjA4NzQ1NTE4N30.RENlg4o4b2RqzoyUyYIKsdQKoRo2kzOe72OnPoLokck';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debug() {
  const { data, error } = await supabase
    .from('automotive')
    .select('id, model, is_public, is_featured')
    .limit(10);
  
  if (error) {
    console.error('Error:', error);
  } else {
    console.table(data);
  }
}

debug();
