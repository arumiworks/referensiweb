/**
 * Draws a delivered model without a browser, with the light and the frame of the app. Use it to make the still, and to see where the markers fall.
 * xvfb-run -a node scripts/render-glb.mjs <model.glb> <still.webp> [notes.json]
 * Needs two packages that the app itself does not: install `gl@next` and `@napi-rs/canvas` in another folder and set RENDER_MODULES to that folder.
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import sharp from 'sharp'
import { Box3, Group, Mesh, PerspectiveCamera, Vector3, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { framer, light } from '../web/play/models/light.ts'

const tools = createRequire(join(process.env.RENDER_MODULES ?? process.cwd(), 'x.js')),
  { createCanvas: glCanvas } = tools('gl'),
  { createCanvas } = tools('@napi-rs/canvas')
globalThis.document = { createElement: () => createCanvas(1, 1) }
const [file, out, notes] = process.argv.slice(2),
  W = 1600,
  H = 1200,
  K = 1.5
const canvas = glCanvas(W * K, H * K),
  context = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })
canvas.style ??= {}
const gl = new WebGLRenderer({ canvas, context, antialias: true })
gl.setSize(W * K, H * K, false)
// The same steps as `load` in web/play/models/stage.tsx.
const b = readFileSync(file),
  model = (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '')).scene,
  group = new Group()
const box = new Box3().setFromObject(model),
  size = box.getSize(new Vector3()),
  k = 4 / Math.max(size.x, size.y, size.z),
  mid = box.getCenter(new Vector3())
model.scale.setScalar(k)
model.position.copy(mid).multiplyScalar(-k)
model.traverse((o) => {
  if (o instanceof Mesh) {
    o.castShadow = true
    o.receiveShadow = true
  }
})
group.add(model)
const built = { group, at: {}, camera: [2.4, 1.6, 6.4] },
  { scene } = light(gl, built, '#e8eef7'),
  cam = new PerspectiveCamera(36, W / H, 0.1, 160),
  f = framer(built, 36)(W / H)
cam.position.copy(f.position)
cam.lookAt(f.target)
cam.updateMatrixWorld()
if (notes)
  for (const [id, p] of Object.entries(JSON.parse(readFileSync(notes, 'utf8')).parts)) {
    const v = model.localToWorld(new Vector3(...p)).project(cam)
    console.log(`${id}: marker at ${Math.round(((v.x + 1) / 2) * W)}, ${Math.round(((1 - v.y) / 2) * H)} in the still`)
  }
gl.render(scene, cam)
const px = new Uint8Array(W * K * H * K * 4)
context.readPixels(0, 0, W * K, H * K, context.RGBA, context.UNSIGNED_BYTE, px)
await sharp(px, { raw: { width: W * K, height: H * K, channels: 4 } })
  .flip()
  .removeAlpha()
  .resize(W, H)
  .webp({ quality: 88 })
  .toFile(out)
console.log(out)
process.exit(0)
