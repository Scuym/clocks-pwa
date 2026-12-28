export const fringe = {
  id: 'fringe',
  name: 'Franges',
  glsl: `
vec4 blob(vec2 p, vec2 centre, vec2 size, vec3 top, vec3 bottom) {
  float inside = 1.0 - smoothstep(0.985, 1.0, length((p - centre) / size));
  return vec4(mix(bottom, top, smoothstep(centre.y - size.y * 0.75, centre.y + size.y * 0.45, p.y)), inside);
}
vec3 paint(vec2 uv, vec2 p, float t) {
  // Saw-tooth strips push the shapes up and down, which tears their edges into spikes.
  float x = p.x * 7.0 + 0.6 * noise(vec2(p.x * 3.0, 4.0));
  float strip = floor(x);
  float amount = 0.13 + 0.10 * sin(strip * 2.4 + t * 0.35);
  vec2 q = p + vec2(0.0, fract(x) * amount * 1.7 - 0.10);

  vec3 col = vec3(0.985);
  vec4 b = blob(q, vec2(1.95, 0.95), vec2(0.20, 0.42), vec3(0.98, 0.25, 0.75), vec3(1.0, 0.25, 0.25));
  col = mix(col, b.rgb, b.a);
  b = blob(q, vec2(1.50, 0.72 + 0.03 * sin(t * 0.21)), vec2(0.52, 0.66), vec3(1.0, 0.22, 0.02), vec3(1.0, 0.58, 0.0));
  col = mix(col, b.rgb, b.a);
  b = blob(q, vec2(0.78, 0.52 + 0.04 * sin(t * 0.17 + 1.0)), vec2(0.56, 0.78), vec3(0.0, 0.21, 0.16), vec3(0.0, 0.32, 0.66));
  col = mix(col, b.rgb, b.a);
  return col + grain() * 0.012;
}`,
}
