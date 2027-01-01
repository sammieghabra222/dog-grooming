import { writeFileSync } from 'node:fs';
import { golden } from '../src/dogs/golden.ts';
import { pack, sculpt } from './sculpt.ts';

for (const breed of [golden]) {
  const mesh = sculpt(breed), file = new URL(`../src/assets/${breed.id}.bin`, import.meta.url), bytes = pack(mesh);
  writeFileSync(file, bytes);
  console.log(`${breed.name}: ${mesh.ao.length} points, ${mesh.index.length / 3} triangles, ${Math.round(bytes.length / 1024)} KB`);
}
