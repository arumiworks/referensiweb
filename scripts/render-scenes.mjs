/**
 * Renders the 3D scenes without a browser, with the same light and frame as the app.
 * node scripts/render-scenes.mjs                 writes web/public/stills/<name>.webp for every scene
 * node scripts/render-scenes.mjs cell,solar /tmp/x 3.5 0.6   other folder, second 3.5, turned by 0.6 radians
 * Needs two packages that the app itself does not: install `gl@next` and `@napi-rs/canvas` in another folder and set RENDER_MODULES to that folder.
 * On a server without a screen, start it with `xvfb-run -a`.
 */
import { createRequire } from 'node:module'
import { join } from 'node:path'
import sharp from 'sharp'
import { PerspectiveCamera, Vector3, WebGLRenderer } from 'three'
import { MODELS } from '../shared/models.ts'
import { BUILD } from '../web/play/models/index.ts'
import { framer, light } from '../web/play/models/light.ts'

const tools = createRequire(join(process.env.RENDER_MODULES ?? process.cwd(), 'x.js')),
  { createCanvas: glCanvas } = tools('gl'),
  { createCanvas } = tools('@napi-rs/canvas')
globalThis.document = { createElement: () => createCanvas(1, 1) }
const [names = Object.keys(MODELS).join(','), out = 'web/public/stills', second = '3', turn = '0'] = process.argv.slice(2),
  W = 1200,
  H = 900,
  K = 2
for (const name of names.split(',')) {
  const canvas = glCanvas(W * K, H * K),
    context = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })
  canvas.style ??= {}
  const gl = new WebGLRenderer({ canvas, context, antialias: true })
  gl.setSize(W * K, H * K, false)
  const built = BUILD[name]()
  built.update?.(Number(second))
  const { scene } = light(gl, built, MODELS[name].backdrop),
    cam = new PerspectiveCamera(36, W / H, 0.1, 160),
    f = framer(built, 36)(W / H)
  cam.position
    .copy(f.position)
    .sub(f.target)
    .applyAxisAngle(new Vector3(0, 1, 0), Number(turn))
    .add(f.target)
  cam.lookAt(f.target)
  gl.render(scene, cam)
  const px = new Uint8Array(W * K * H * K * 4)
  context.readPixels(0, 0, W * K, H * K, context.RGBA, context.UNSIGNED_BYTE, px)
  await sharp(px, { raw: { width: W * K, height: H * K, channels: 4 } })
    .flip()
    .removeAlpha()
    .resize(W, H)
    .webp({ quality: 84 })
    .toFile(join(out, `${name}.webp`))
  console.log(name)
  gl.dispose()
}
process.exit(0)
