import { createServer } from 'vite';
import { resolve } from 'path';

async function run() {
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { port: 5174 }
  });
  await server.listen();
  console.log('Server listening on port 5174');
  
  const module = await server.ssrLoadModule('/src/lib/supabase.ts');
  const items = await module.automotiveService.getAll();
  const xr = items.find(i => i.model.includes('XR'));
  console.log('XR id:', xr.id);
  const primary = await module.automotiveService.fetchVehicleImage(xr.id, 'primary');
  console.log('Primary image type:', typeof primary);
  console.log('Primary image length:', primary ? primary.length : 'null');
  
  await server.close();
}
run();
