export const waves = {
  id: 'waves',
  name: 'Dégradé ondulé',
  glsl: `
vec3 paint(vec2 uv, vec2 p, float t) {
  // Bands follow large arcs centred below the frame.
  vec2 c = p - vec2(0.25, -1.35);
  float r = length(c), a = atan(c.x, c.y);
  float bend = r + 0.10 * sin(a * 3.0 + t * 0.10);
  float streak = fbm(vec2(bend * 7.0 - t * 0.06, a * 1.3 + t * 0.04));
  float fine = noise(vec2(bend * 15.0 + t * 0.05, a * 1.6));

  vec3 green = vec3(0.16, 0.27, 0.02), teal = vec3(0.16, 0.42, 0.36);
  vec3 lilac = vec3(0.70, 0.56, 0.74), blue = vec3(0.31, 0.46, 0.73);
  vec3 coral = vec3(1.0, 0.50, 0.32), red = vec3(1.0, 0.13, 0.02);

  vec3 low = mix(green, teal, smoothstep(0.25, 0.75, uv.x * 0.75 + (streak - 0.5) * 1.1));
  vec3 cool = mix(lilac, blue, smoothstep(0.45, 0.72, fine));
  vec3 high = mix(cool, coral, smoothstep(0.15, 0.62, uv.x + (streak - 0.5) * 0.7));
  high = mix(high, red, smoothstep(0.85, 1.45, uv.x + uv.y * 0.75));

  float edge = bend - 1.74 - 0.30 * smoothstep(0.25, 1.0, uv.x) + (streak - 0.5) * 0.85;
  vec3 col = mix(low, high, smoothstep(-0.10, 0.16, edge));
  return col + grain() * 0.055;
}`,
}
