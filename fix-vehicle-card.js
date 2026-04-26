import fs from 'fs';
const file = 'src/components/VehicleCard.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('LazyImage')) {
  content = content.replace("import { getImageUrl } from '../lib/imageUtils';", "import { LazyImage } from './LazyImage';\nimport { automotiveService } from '../lib/supabase';");
  
  content = content.replace(/<img\s+src=\{getImageUrl\(vehicle\.primary_image\)\}\s+alt=\{vehicle\.model\}\s+className="([^"]+)"\s+loading="lazy"\s+\/>/g, 
  `<LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="$1"
          />`);
          
  // there might be one without getImageUrl
  content = content.replace(/<img\s+src=\{vehicle\.primary_image\}\s+alt=\{vehicle\.model\}\s+className="([^"]+)"\s+loading="lazy"\s+\/>/g, 
  `<LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="$1"
          />`);

  fs.writeFileSync(file, content);
  console.log("Updated VehicleCard.tsx to use LazyImage");
}
