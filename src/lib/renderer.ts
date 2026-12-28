import { findBackground } from '../backgrounds/index.ts'
import { fragmentSource, vertexSource } from '../backgrounds/shader.ts'

// iOS caps how many WebGL contexts a page may hold, and a gallery shows many
// backgrounds at once. So one hidden WebGL canvas draws them all, and each
// visible background is a plain 2D canvas that receives a copy.

interface Target {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  backgroundId: string
  visible: boolean
}
interface Program {
  program: WebGLProgram
  size: WebGLUniformLocation | null
  time: WebGLUniformLocation | null
}

const FRAME = 1000 / 30
const MAX_WIDTH = 1280

const targets = new Map<Element, Target>()
const programs = new Map<string, Program>()
let gl: WebGLRenderingContext | null = null
let timer = 0
let last = 0

const setup = () => {
  const source = document.createElement('canvas')
  gl = source.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true })
  if (!gl) return
  const bindTriangle = () => {
    if (!gl) return
    programs.clear()
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
  bindTriangle()
  // iOS may drop the context while the app is in the background.
  source.addEventListener('webglcontextlost', (event) => event.preventDefault())
  source.addEventListener('webglcontextrestored', bindTriangle)
}

const compile = (gl: WebGLRenderingContext, id: string): Program => {
  const cached = programs.get(id)
  if (cached) return cached
  const program = gl.createProgram()
  const attach = (type: number, code: string) => {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(`Background "${id}":`, gl.getShaderInfoLog(shader))
    }
    gl.attachShader(program, shader)
  }
  attach(gl.VERTEX_SHADER, vertexSource)
  attach(gl.FRAGMENT_SHADER, fragmentSource(findBackground(id).glsl))
  gl.bindAttribLocation(program, 0, 'position')
  gl.linkProgram(program)
  const entry = {
    program,
    size: gl.getUniformLocation(program, 'uSize'),
    time: gl.getUniformLocation(program, 'uTime'),
  }
  programs.set(id, entry)
  return entry
}

const draw = (target: Target, seconds: number) => {
  const { canvas, context } = target
  if (!gl || gl.isContextLost()) return
  const ratio = Math.min(devicePixelRatio, 2, MAX_WIDTH / Math.max(canvas.clientWidth, 1))
  const width = Math.round(canvas.clientWidth * ratio)
  const height = Math.round(canvas.clientHeight * ratio)
  if (!width || !height) return
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  // The shared canvas only grows, because resizing it on every draw is slow.
  const source = gl.canvas as HTMLCanvasElement
  if (source.width < width) source.width = width
  if (source.height < height) source.height = height

  const { program, size, time } = compile(gl, target.backgroundId)
  gl.viewport(0, 0, width, height)
  gl.useProgram(program)
  gl.uniform2f(size, width, height)
  gl.uniform1f(time, seconds)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  context.drawImage(source, 0, source.height - height, width, height, 0, 0, width, height)
}

const still = matchMedia('(prefers-reduced-motion: reduce)')

const loop = (now: number) => {
  timer = requestAnimationFrame(loop)
  if (now - last < FRAME - 2) return
  last = now
  // Start partway in: the first seconds of some shaders are less interesting.
  const seconds = still.matches ? 20 : 20 + now / 1000
  for (const target of targets.values()) if (target.visible) draw(target, seconds)
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const target = targets.get(entry.target)
    if (target) target.visible = entry.isIntersecting
  }
})

/** Animates a background in a canvas until the returned function is called. */
export const attachBackground = (canvas: HTMLCanvasElement, backgroundId: string) => {
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) return () => {}
  if (!gl) setup()
  targets.set(canvas, { canvas, context, backgroundId, visible: true })
  observer.observe(canvas)
  if (targets.size === 1) timer = requestAnimationFrame(loop)
  return () => {
    observer.unobserve(canvas)
    targets.delete(canvas)
    if (!targets.size) cancelAnimationFrame(timer)
  }
}
