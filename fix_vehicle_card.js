import fs from 'fs';
const file = 'src/components/VehicleCard.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('getImageUrl')) {
  content = content.replace("import { type AutomotiveItem } from '../lib/supabase';", "import { type AutomotiveItem } from '../lib/supabase';\nimport { getImageUrl } from '../lib/imageUtils';");
  content = content.replace(/src=\{vehicle\.primary_image\}/g, "src={getImageUrl(vehicle.primary_image)}");
  fs.writeFileSync(file, content);
  console.log("Fixed VehicleCard.tsx");
} else {
  console.log("Already uses getImageUrl");
}
