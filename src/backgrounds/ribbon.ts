export const ribbon = {
  id: 'ribbon',
  name: 'Ruban',
  glsl: `
vec3 ramp(float x) {
  vec3 c = mix(vec3(0.0, 0.36, 0.18), vec3(0.0, 0.47, 0.88), smoothstep(0.02, 0.28, x));
  c = mix(c, vec3(0.98, 0.62, 0.78), smoothstep(0.34, 0.50, x));
  c = mix(c, vec3(1.0, 0.74, 0.02), smoothstep(0.58, 0.72, x));
  c = mix(c, vec3(1.0, 0.16, 0.0), smoothstep(0.78, 0.90, x));
  return mix(c, vec3(0.10, 0.28, 0.16), smoothstep(0.94, 1.03, x));
}
vec3 paint(vec2 uv, vec2 p, float t) {
  float phase = uv.x * 8.6 + 0.35 * sin(t * 0.12);
  float middle = 0.60 - 0.19 * sin(phase - 0.55);
  float slope = -0.19 * 8.6 * cos(phase - 0.55) * uSize.y / uSize.x;
  // Divide by the slope so the ribbon keeps the same thickness in the bends.
  float d = abs(uv.y - middle) / sqrt(1.0 + slope * slope);
  float inside = 1.0 - smoothstep(0.180, 0.190, d);
  vec3 body = ramp(uv.x + (uv.y - middle) * 0.12) + (0.10 - d) * 0.15;
  return mix(vec3(0.925, 0.910, 0.890), body, inside) + grain() * 0.02;
}`,
}
