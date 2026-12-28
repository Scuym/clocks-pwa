import { waves } from './waves'
import { sweep } from './sweep'
import { glass } from './glass'
import { plane } from './plane'
import { fringe } from './fringe'
import { ribbon } from './ribbon'

export interface Background {
  id: string
  name: string
  /** GLSL body defining `vec3 paint(vec2 uv, vec2 p, float t)`. See shader.ts for the helpers. */
  glsl: string
}

/** To add a background: create a file next to this one and list it here. */
export const backgrounds: Background[] = [waves, sweep, glass, plane, fringe, ribbon]

export const findBackground = (id: string) => backgrounds.find((b) => b.id === id) ?? backgrounds[0]
