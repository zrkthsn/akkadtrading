import fs from 'fs';
const file = 'src/components/VehicleCard.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('{vehicle.brand}', '{vehicle.brand} (Img: {vehicle.primary_image?.length || 0})');
fs.writeFileSync(file, content);
