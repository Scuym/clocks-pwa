export const plane = {
  id: 'plane',
  name: 'Plan 3D',
  glsl: `
vec3 paint(vec2 uv, vec2 p, float t) {
  // A horizon at 45%: below it the noise is stretched like a floor in perspective.
  float depth = max(0.52 - uv.y, 0.02);
  vec2 ground = vec2((uv.x - 0.5) / (depth + 0.35), 0.5 / (depth + 0.25) + t * 0.07);
  float n = fbm(ground * 2.2);
  vec3 col = mix(vec3(0.04, 0.03, 0.50), vec3(0.28, 0.20, 0.86), smoothstep(0.75, 0.25, uv.y + (n - 0.5) * 0.5));
  vec2 q = uv - vec2(0.56 + 0.06 * sin(t * 0.11), 0.16 + 0.04 * sin(t * 0.17));
  q.x *= 1.5;
  float blob = smoothstep(0.42, 0.18, length(q) + (n - 0.5) * 0.28);
  col = mix(col, vec3(0.86, 0.52, 0.42), blob);
  return col + grain() * 0.09;
}`,
}
