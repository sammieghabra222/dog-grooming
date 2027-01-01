import { mkdirSync, writeFileSync } from 'node:fs';
import { dogs } from '../src/dogs/index.ts';
import { pack, sculpt } from './sculpt.ts';

// Run with breed ids to rebuild only those, or with none to rebuild all.
const only = process.argv.slice(2), folder = new URL('../public/dogs/', import.meta.url);
mkdirSync(folder, { recursive: true });
for (const breed of dogs) {
  if (only.length && !only.includes(breed.id)) continue;
  const mesh = sculpt(breed), bytes = pack(mesh);
  writeFileSync(new URL(`${breed.id}.bin`, folder), bytes);
  console.log(`${breed.name}: ${mesh.ao.length} points, ${mesh.index.length / 3} triangles, ${Math.round(bytes.length / 1024)} KB`);
}
