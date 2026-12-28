export const glass = {
  id: 'glass',
  name: 'Verre liquide',
  glsl: `
/** Brightness of the refracted ridge; sampled once per channel to split the colours. */
float ridge(vec2 uv, float shift, float t) {
  float line = uv.x + uv.y * 0.42 - 0.98 + 0.10 * sin(uv.y * 4.5 + t * 0.22) + shift;
  float main = smoothstep(-0.10, 0.0, line) * (1.0 - smoothstep(0.05, 0.13, line));
  float second = smoothstep(0.24, 0.29, line + 0.05 * sin(uv.y * 7.0 - t * 0.3));
  return main + second;
}
vec3 paint(vec2 uv, vec2 p, float t) {
  vec3 col = mix(vec3(0.17, 0.17, 0.23), vec3(0.30, 0.33, 0.32), smoothstep(0.35, 0.0, uv.x));
  float glow = exp(-3.2 * length((uv - vec2(0.27 + 0.04 * sin(t * 0.13), 0.04)) * vec2(1.7, 1.0)));
  col += vec3(0.62, 0.63, 0.68) * glow;
  float split = 0.018 + 0.022 * noise(vec2(uv.y * 3.0, t * 0.15));
  vec3 light = vec3(ridge(uv, split, t), ridge(uv, 0.0, t), ridge(uv, -split, t));
  col = mix(col, vec3(0.98), light);
  float rim = smoothstep(0.035, 0.0, uv.y) * 0.55;
  return col * (1.0 - rim) + grain() * 0.012;
}`,
}
