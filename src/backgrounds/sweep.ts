export const sweep = {
  id: 'sweep',
  name: 'Dégradé vague',
  glsl: `
vec3 paint(vec2 uv, vec2 p, float t) {
  float bend = 0.16 * sin(uv.y * 3.2 + t * 0.16) + 0.10 * (fbm(p * 1.4 + t * 0.05) - 0.5);
  float d = uv.x - uv.y * 0.34 + bend * 0.55 + 0.10;

  vec3 col = vec3(0.95, 0.55, 0.16);
  col = mix(col, vec3(1.0, 0.07, 0.02), smoothstep(0.06, 0.24, d));
  col = mix(col, vec3(0.93, 0.29, 0.62), smoothstep(0.28, 0.40, d));
  vec3 light = mix(vec3(0.93, 0.88, 0.84), vec3(0.88, 0.32, 0.72), smoothstep(0.15, 0.75, uv.y));
  col = mix(col, light, smoothstep(0.38, 0.50, d));
  col = mix(col, vec3(0.05, 0.45, 0.98), smoothstep(0.52, 0.60, d));
  col = mix(col, vec3(0.01, 0.01, 0.02), smoothstep(0.60, 0.80, d));
  return col + grain() * 0.06;
}`,
}
