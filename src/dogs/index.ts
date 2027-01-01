import type { Breed } from './types.ts';
import { golden } from './golden.ts';
import { aussie, beagle, bichon, collie, corgi, dachshund, doberman, husky, longhair, pomeranian, poodle, rottweiler, schnauzer, shepherd, shiba, xolo, yorkie } from './breeds.ts';

/** Every dog that can visit the shop, in the order they appear. */
export const dogs: Breed[] = [golden, beagle, corgi, husky, poodle, yorkie, pomeranian, schnauzer, bichon, xolo, collie, aussie, doberman, rottweiler, shiba, dachshund, longhair, shepherd];
