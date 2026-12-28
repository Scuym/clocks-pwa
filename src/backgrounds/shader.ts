export const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

/**
 * Wraps a background's `paint` function.
 * - uv: 0..1 on both axes, origin bottom left
 * - p:  same origin, but square units (p.y is 0..1, p.x is 0..aspect)
 * - t:  seconds
 */
export const fragmentSource = (glsl: string) => `
precision highp float;
uniform vec2 uSize;
uniform float uTime;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.03 + 7.1) * 0.3 + noise(p * 4.01 + 3.7) * 0.15;
}
/** -1..1, for film grain. */
float grain() { return hash(gl_FragCoord.xy) * 2.0 - 1.0; }

${glsl}

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = vec2(uv.x * uSize.x / uSize.y, uv.y);
  gl_FragColor = vec4(clamp(paint(uv, p, uTime), 0.0, 1.0), 1.0);
}
`
