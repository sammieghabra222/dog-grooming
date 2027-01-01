import * as THREE from 'three';
import { BONES } from './dogs/types.ts';
import type { Coat } from './dogs/types.ts';

/** A tiling block of hair cross-sections. Red is distance to the nearest hair, green is that hair's random height. */
let strands: THREE.Data3DTexture | undefined;

function strandTexture(): THREE.Data3DTexture {
  if (strands) return strands;
  const size = 64, cells = 16, k = cells / size;
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const pts = Float32Array.from({ length: cells ** 3 * 4 }, rnd), data = new Uint8Array(size ** 3 * 2);
  for (let z = 0, o = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++, o += 2) {
    const px = (x + 0.5) * k, py = (y + 0.5) * k, pz = (z + 0.5) * k, cx = px | 0, cy = py | 0, cz = pz | 0;
    let best = 9, id = 0;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) {
      const c = (((cz + l) & 15) * 256 + ((cy + j) & 15) * 16 + ((cx + i) & 15)) * 4;
      const dx = cx + i + 0.15 + pts[c] * 0.7 - px, dy = cy + j + 0.15 + pts[c + 1] * 0.7 - py, dz = cz + l + 0.15 + pts[c + 2] * 0.7 - pz;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < best) { best = d; id = pts[c + 3]; }
    }
    data[o] = Math.min(255, Math.sqrt(best) * 255); data[o + 1] = id * 255;
  }
  const t = new THREE.Data3DTexture(data, size, size, size);
  t.format = THREE.RGFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return strands = t;
}

const vertexShader = /* glsl */ `
uniform mat4 uBones[${BONES.length}];
uniform float uLayers, uLie, uCurl;
uniform vec3 uSway;
in vec4 aSkinIndex, aSkinWeight, aColor, aDyn;
in vec4 aState, aExtra;
in vec3 aComb;
in float aFur;
out vec3 vRest, vLock, vColor, vNormal2, vHair, vView;
out vec4 vState;
out float vH, vAo, vLen, vCream;

vec3 wobble(vec3 p) {
  return sin(p.yzx * 21.0 + sin(p.zxy * 17.0) * 2.0) * .6 + sin(p.zxy * 43.0 + p * 9.0) * .4;
}

void main() {
  // Layer 0 drawn first is the outermost, so covered inner layers are skipped.
  float h = uLayers < 1.5 ? 0.0 : 1.0 - float(gl_InstanceID) / (uLayers - 1.0);
  mat4 m = uBones[int(aSkinIndex.x)] * aSkinWeight.x + uBones[int(aSkinIndex.y)] * aSkinWeight.y
         + uBones[int(aSkinIndex.z)] * aSkinWeight.z + uBones[int(aSkinIndex.w)] * aSkinWeight.w;
  vec3 n = normalize(mat3(m) * normal);
  vec3 natural = normalize(mat3(m) * aComb);
  vec3 comb = normalize(mix(natural, aDyn.xyz - n * dot(aDyn.xyz, n), aDyn.w * .75) + .001);
  float aKnot = aState.x, suds = aState.z, wet = aState.w * (1.0 - suds), grow = aExtra.x;
  float len = aFur * (1.0 - .18 * aKnot) * (1.0 - .3 * wet);
  len = grow > 0.0 ? len * (1.0 + .55 * grow) + .05 * grow * smoothstep(.02, .06, aFur) : len * (1.0 + grow);
  len = min(len, .5) + suds * .035;
  vec3 mess = wobble(position);
  comb += mess * (max(grow, 0.0) * .5 + wet * .25 + aKnot * 1.35 + .13 + uCurl * .5);
  // Long hair hangs further over than short hair.
  float lie = mix(.55, 1.15, smoothstep(.04, .2, aFur)) * uLie + wet * .35;
  vec3 hair = n * (h * (1.0 - .32 * h * lie)) + comb * h * h * lie * .85 + vec3(0., -.22, 0.) * h * h * lie;
  hair += uSway * h * h * smoothstep(.03, .18, aFur);
  vec3 p = (m * vec4(position, 1.0)).xyz + hair * len;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vRest = position;
  // Stretch locks along the way the hair lies.
  vLock = position - aComb * dot(position, aComb) * .75 * (1.0 - uCurl); vColor = aColor.rgb; vAo = aColor.a; vH = h; vState = vec4(aKnot, aState.y, suds, wet); vCream = aExtra.y; vLen = len;
  vNormal2 = normalize(mat3(modelMatrix) * (n + comb * .25 * h));
  vHair = normalize(mat3(modelMatrix) * (n * .5 + comb));
  vView = cameraPosition - (modelMatrix * vec4(p, 1.0)).xyz;
}`;

const fragmentShader = /* glsl */ `
precision highp float;
precision highp sampler3D;
uniform sampler3D uStrands;
uniform vec3 uSun;
uniform float uStep, uCurl, uShine, uFine, uGrizzle;
in vec3 vRest, vLock, vColor, vNormal2, vHair, vView;
in vec4 vState;
in float vH, vAo, vLen, vCream;
out vec4 color;

void main() {
  float vKnot = vState.x, dirt = vState.y, suds = vState.z, wet = vState.w;
  vec2 hair = texture(uStrands, vRest * 7.0 * uFine).rg;
  vec2 tuft = texture(uStrands, vLock * mix(1.05, 1.5, uCurl) + .31).rg;
  float lock = 1.0 - smoothstep(.1, .85, tuft.r);
  float alpha = 1.0;
  if (vH > .001) {
    // Jitter each pixel's height by up to half a layer to hide the steps between layers.
    float h = vH + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * uStep;
    float top = mix(.62, 1.0, hair.g) * mix(mix(.62, .74, uCurl), 1.0, lock);
    top *= mix(1.0, .55 + .6 * lock, max(vKnot, wet * .9));
    top = mix(top, .75 + .35 * lock, suds);
    float radius = .78 * pow(max(0.0, 1.0 - h / top), mix(.5, .22, uCurl));
    alpha = clamp((radius - hair.r) / max(fwidth(hair.r), .04) + .5, 0.0, 1.0);
    if (alpha < .1) discard;
  }
  vec3 N = normalize(vNormal2), V = normalize(vView), T = normalize(vHair);
  vec3 base = pow(vColor, vec3(2.2));
  // Short, sleek fur shows less variation than long locks.
  float longHair = smoothstep(.02, .09, vLen);
  base *= mix(1.0, mix(.72, 1.06, lock), uCurl * longHair);
  base *= mix(1.0, mix(.84, 1.14, hair.g) * mix(.87, 1.07, lock), mix(.35, 1.0, longHair));
  base = mix(base, base * vec3(.44, .36, .32), vKnot * .9);
  base *= mix(1.0, mix(.45, 1.75, smoothstep(.25, .75, hair.g)), uGrizzle * (1.0 - smoothstep(.25, .6, vColor.g)));
  base = mix(base, vec3(.10, .055, .028) * mix(.7, 1.3, hair.g), smoothstep(.1, .75, dirt * 1.25 - .3 * tuft.r) * .85);
  base *= 1.0 - wet * .42;
  base = mix(base, vec3(.86, .93, 1.0) * mix(.82, 1.06, smoothstep(.55, .1, hair.r)), smoothstep(.12, .6, suds + .25 * lock * suds));
  base = mix(base, vec3(.95, .93, .88), vCream * (.42 + .25 * lock));
  float depth = mix(1.0, mix(mix(.42, .62, uCurl), 1.1, pow(vH, .75)), smoothstep(.015, .07, vLen));
  float sun = pow(clamp(dot(N, uSun) * .5 + .5, 0.0, 1.0), 1.5);
  float sky = N.y * .5 + .5;
  vec3 light = vec3(1.0, .93, .82) * sun * 1.0 + mix(vec3(.36, .27, .25), vec3(.46, .5, .56), sky);
  float th = dot(T, normalize(uSun + V));
  float shine = pow(max(0.0, 1.0 - th * th), 24.0) * sun * mix(.1, .26, longHair) * uShine * (1.0 - vKnot) * vH;
  shine += (pow(max(0.0, dot(N, normalize(uSun + V))), 30.0) * .35 + shine * 1.5) * wet * vH;
  depth = mix(depth, 1.0, suds * .7);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * .28 * (.3 + sky) * vH;
  vec3 c = base * light * depth * mix(.45, 1.0, vAo) + vec3(1.0, .88, .68) * shine + base * rim * 1.6;
  // Bare skin has a soft sheen.
  c += vec3(1.0, .9, .85) * pow(max(0.0, dot(N, normalize(uSun + V))), 14.0) * .13 * (1.0 - smoothstep(.002, .006, vLen));
  color = vec4(pow(c, vec3(1.0 / 2.2)), alpha);
}`;

export function furMaterial(bones: THREE.Matrix4[], sun: THREE.Vector3, coat: Coat): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader, fragmentShader, alphaToCoverage: true,
    uniforms: {
      uBones: { value: bones }, uLayers: { value: 24 }, uStep: { value: 0 }, uLie: { value: coat.lie }, uCurl: { value: coat.curl }, uShine: { value: coat.shine }, uFine: { value: coat.fine }, uGrizzle: { value: coat.grizzle ?? 0 },
      uSway: { value: new THREE.Vector3() }, uSun: { value: sun }, uStrands: { value: strandTexture() },
    },
  });
}
