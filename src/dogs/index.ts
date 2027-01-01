import type { Breed } from './types.ts';
import { golden } from './golden.ts';
import { beagle, bichon, corgi, husky, pomeranian, poodle, schnauzer, xolo, yorkie } from './breeds.ts';

/** Every dog that can visit the shop, in the order they appear. */
export const dogs: Breed[] = [golden, beagle, corgi, husky, poodle, yorkie, pomeranian, schnauzer, bichon, xolo];
