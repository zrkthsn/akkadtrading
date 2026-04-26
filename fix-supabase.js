import fs from 'fs';
const file = 'src/lib/supabase.ts';
let content = fs.readFileSync(file, 'utf8');

const listColumns = `
const LIST_COLUMNS = \`
  id, model, brand, year, engine, style, description, specifications, features, 
  warranty, availability, is_featured, mileage, price, sold_price, sold_at, 
  cost_price, buyer_name, buyer_phone, color, transmission, created_at, updated_at
\`.replace(/\\s+/g, '');
`;

content = content.replace("export const automotiveService = {", listColumns + "\nexport const automotiveService = {\n  async fetchVehicleImage(id: string, type: 'primary' | 'sub' = 'primary'): Promise<string | string[]> {\n    try {\n      const column = type === 'primary' ? 'primary_image' : 'sub_images';\n      const { data, error } = await supabase.from('automotive').select(column).eq('id', id).maybeSingle();\n      if (error) throw error;\n      return data ? (data as any)[column] : (type === 'primary' ? '' : []);\n    } catch (err) {\n      console.error('Error fetching vehicle image:', err);\n      return type === 'primary' ? '' : [];\n    }\n  },");

content = content.replace(/\.from\('automotive'\)\s*\n\s*\.select\('\*'\)/g, ".from('automotive')\n      .select(LIST_COLUMNS)");

// We need getById to still select('*') so it gets images for the details page!
content = content.replace(/getById\(id: string\): Promise<AutomotiveItem \| null> \{\n    const \{ data, error \} = await supabase\n      \.from\('automotive'\)\n      \.select\(LIST_COLUMNS\)/, "getById(id: string): Promise<AutomotiveItem | null> {\n    const { data, error } = await supabase\n      .from('automotive')\n      .select('*')");

fs.writeFileSync(file, content);
