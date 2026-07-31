import type { FramesSource } from "./types"

export interface SampleOptions {
  frameCount: number
  width: number
  height: number
  onProgress?: (done: number, total: number) => void
}

interface Rgb {
  r: number
  g: number
  b: number
}

function hexToRgb(hex: string): Rgb {
  const value = hex.replace("#", "")
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  }
}

function rgbCss(c: Rgb, alpha = 1): string {
  return `rgba(${c.r},${c.g},${c.b},${alpha})`
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u
}

function lerpRgb(a: Rgb, b: Rgb, u: number): Rgb {
  return {
    r: Math.round(lerp(a.r, b.r, u)),
    g: Math.round(lerp(a.g, b.g, u)),
    b: Math.round(lerp(a.b, b.b, u)),
  }
}

/** Piecewise-linear interpolation across keyframes. */
function keyLerp(keyframes: Array<[number, Rgb]>, t: number): Rgb {
  const u = Math.max(0, Math.min(1, t))
  for (let i = 0; i < keyframes.length - 1; i++) {
    const [t0, c0] = keyframes[i]
    const [t1, c1] = keyframes[i + 1]
    if (u >= t0 && u <= t1) {
      const span = t1 - t0
      return lerpRgb(c0, c1, span === 0 ? 0 : (u - t0) / span)
    }
  }
  return keyframes[u <= 0.5 ? 0 : keyframes.length - 1][1]
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawVilla(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  s: number,
  t: number,
) {
  const lightLevel = Math.max(0, Math.min(1, (t - 0.18) / 0.5))
  const warm = hexToRgb("#FFC89A")
  const wall = hexToRgb("#E7E2D6")
  const wallShadow = hexToRgb("#CFC8B8")
  const roof = hexToRgb("#1E2229")
  const roofEdge = hexToRgb("#333943")

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.30)"
  ctx.beginPath()
  ctx.ellipse(cx, groundY + 6 * s, 300 * s, 22 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  const mainW = 300 * s
  const mainH = 148 * s
  const mainX = cx - mainW / 2
  const mainTop = groundY - mainH

  // Lower wing (left)
  const wingW = 190 * s
  const wingH = 92 * s
  const wingX = mainX - wingW + 18 * s
  const wingTop = groundY - wingH
  ctx.fillStyle = rgbCss(wallShadow)
  ctx.fillRect(wingX, wingTop, wingW, wingH)
  ctx.fillStyle = rgbCss(wall)
  ctx.fillRect(wingX + 2 * s, wingTop + 2 * s, wingW - 4 * s, wingH - 2 * s)
  // Wing glass
  ctx.fillStyle = rgbCss(lerpRgb(hexToRgb("#3A4152"), warm, lightLevel), 0.95)
  ctx.fillRect(wingX + 22 * s, wingTop + 16 * s, wingW - 44 * s, 30 * s)
  // Wing roof slab
  ctx.fillStyle = rgbCss(roof)
  ctx.fillRect(wingX - 8 * s, wingTop - 8 * s, wingW + 12 * s, 10 * s)

  // Main volume
  ctx.fillStyle = rgbCss(wallShadow)
  ctx.fillRect(mainX, mainTop, mainW, mainH)
  ctx.fillStyle = rgbCss(wall)
  ctx.fillRect(mainX + 2 * s, mainTop + 2 * s, mainW - 4 * s, mainH - 2 * s)

  // Glass band across the main facade
  const glassTop = mainTop + 44 * s
  const glassH = 70 * s
  ctx.fillStyle = rgbCss(lerpRgb(hexToRgb("#2C3247"), warm, lightLevel), 0.96)
  ctx.fillRect(mainX + 14 * s, glassTop, mainW - 28 * s, glassH)

  // Mullions (window frames)
  ctx.fillStyle = "rgba(20,22,28,0.55)"
  const mullions = 7
  for (let i = 0; i <= mullions; i++) {
    const mx = mainX + 14 * s + (i * (mainW - 28 * s)) / mullions
    ctx.fillRect(mx - 1.2 * s, glassTop, 2.4 * s, glassH)
  }
  ctx.fillStyle = "rgba(20,22,28,0.55)"
  ctx.fillRect(mainX + 14 * s, glassTop + glassH * 0.55, mainW - 28 * s, 2 * s)

  // Interior warm glow reflection on glass
  if (lightLevel > 0.02) {
    const g = ctx.createLinearGradient(
      mainX + 14 * s,
      glassTop,
      mainX + 14 * s,
      glassTop + glassH,
    )
    g.addColorStop(0, rgbCss(warm, 0))
    g.addColorStop(0.5, rgbCss(warm, 0.35 * lightLevel))
    g.addColorStop(1, rgbCss(warm, 0))
    ctx.fillStyle = g
    ctx.fillRect(mainX + 14 * s, glassTop, mainW - 28 * s, glassH)
  }

  // Solid upper wall with a warm slot window
  ctx.fillStyle = rgbCss(lerpRgb(hexToRgb("#3A4152"), warm, lightLevel), 0.95)
  ctx.fillRect(mainX + 40 * s, mainTop + 12 * s, 130 * s, 20 * s)

  // Main roof slab (flat, overhanging)
  ctx.fillStyle = rgbCss(roof)
  ctx.fillRect(mainX - 16 * s, mainTop - 14 * s, mainW + 32 * s, 12 * s)
  ctx.fillStyle = rgbCss(roofEdge)
  ctx.fillRect(mainX - 16 * s, mainTop - 2 * s, mainW + 32 * s, 3 * s)
  // Roof underlight
  ctx.fillStyle = rgbCss(warm, 0.08 + 0.2 * lightLevel)
  ctx.fillRect(mainX - 16 * s, mainTop - 2 * s, mainW + 32 * s, 3.5 * s)

  // Entrance: recessed doorway + step
  const doorX = mainX + 14 * s
  const doorY = groundY - 64 * s
  ctx.fillStyle = "#171A20"
  ctx.fillRect(doorX, doorY, 44 * s, 64 * s)
  ctx.fillStyle = rgbCss(warm, 0.5 + 0.5 * lightLevel)
  ctx.fillRect(doorX + 5 * s, doorY + 5 * s, 34 * s, 54 * s)
  ctx.fillStyle = rgbCss(wallShadow)
  ctx.fillRect(doorX - 6 * s, groundY - 6 * s, 56 * s, 6 * s)

  // Pool in front
  const poolW = 240 * s
  const poolH = 74 * s
  const poolX = cx - poolW / 2
  const poolY = groundY + 10 * s
  ctx.fillStyle = "rgba(20, 24, 32, 0.6)"
  ctx.fillRect(poolX - 4 * s, poolY - 4 * s, poolW + 8 * s, poolH + 8 * s)
  const waterGrad = ctx.createLinearGradient(poolX, poolY, poolX, poolY + poolH)
  waterGrad.addColorStop(0, "#2C6E74")
  waterGrad.addColorStop(1, "#16464E")
  ctx.fillStyle = waterGrad
  ctx.fillRect(poolX, poolY, poolW, poolH)
  // Water reflections
  ctx.fillStyle = rgbCss(warm, 0.5 * lightLevel)
  for (let i = 0; i < 5; i++) {
    const ry = poolY + 8 * s + i * 14 * s
    const rw = (poolW - 60 * s) * (1 - i * 0.12)
    ctx.fillRect(poolX + (poolW - rw) / 2, ry, rw, 2.2 * s)
  }
  ctx.strokeStyle = "rgba(232,228,214,0.5)"
  ctx.lineWidth = 2 * s
  ctx.strokeRect(poolX, poolY, poolW, poolH)

  // Tree silhouettes behind
  const treeColor = "rgba(24, 30, 42, 0.9)"
  ctx.fillStyle = treeColor
  ctx.beginPath()
  ctx.ellipse(cx + 205 * s, groundY - 40 * s, 34 * s, 52 * s, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(cx + 202 * s, groundY - 46 * s, 6 * s, 48 * s)
  ctx.beginPath()
  ctx.ellipse(cx - 260 * s, groundY - 28 * s, 24 * s, 36 * s, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  stars: Array<[number, number, number]>,
) {
  const horizonY = h * 0.66

  // Sky gradient across three keyframe windows
  const skyTop = keyLerp(
    [
      [0, hexToRgb("#101A33")],
      [0.45, hexToRgb("#191A3C")],
      [1, hexToRgb("#05060C")],
    ],
    t,
  )
  const skyMid = keyLerp(
    [
      [0, hexToRgb("#38456A")],
      [0.45, hexToRgb("#C0603B")],
      [1, hexToRgb("#141B31")],
    ],
    t,
  )
  const skyBottom = keyLerp(
    [
      [0, hexToRgb("#5C6C8C")],
      [0.5, hexToRgb("#E0895A")],
      [1, hexToRgb("#1C2438")],
    ],
    t,
  )

  const sky = ctx.createLinearGradient(0, 0, 0, horizonY)
  sky.addColorStop(0, rgbCss(skyTop))
  sky.addColorStop(0.55, rgbCss(skyMid))
  sky.addColorStop(1, rgbCss(skyBottom))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  // Sun / dusk glow
  const sunVisible = 1 - Math.max(0, (t - 0.52) / 0.3)
  if (sunVisible > 0) {
    const sunX = w * 0.34
    const sunY = horizonY - h * 0.1 * (1 - t * 0.5)
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.4)
    glow.addColorStop(0, rgbCss(hexToRgb("#FFB478"), 0.85 * sunVisible))
    glow.addColorStop(0.25, rgbCss(hexToRgb("#E8784A"), 0.28 * sunVisible))
    glow.addColorStop(1, rgbCss(hexToRgb("#E8784A"), 0))
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, horizonY)
    ctx.fillStyle = rgbCss(hexToRgb("#FFE3BC"), 0.95 * sunVisible)
    ctx.beginPath()
    ctx.arc(sunX, sunY, h * 0.028, 0, Math.PI * 2)
    ctx.fill()
  }

  // Stars fade in at night
  const starAlpha = Math.max(0, (t - 0.6) / 0.35)
  if (starAlpha > 0) {
    for (const [sx, sy, sr] of stars) {
      ctx.fillStyle = rgbCss(hexToRgb("#EAF2FF"), sr * starAlpha)
      ctx.fillRect(sx, sy, 1.6, 1.6)
    }
  }

  // Distant mountain silhouette
  ctx.fillStyle = rgbCss(hexToRgb("#1D2538"))
  ctx.beginPath()
  ctx.moveTo(0, horizonY)
  ctx.lineTo(w * 0.18, horizonY - h * 0.16)
  ctx.lineTo(w * 0.34, horizonY - h * 0.05)
  ctx.lineTo(w * 0.52, horizonY - h * 0.2)
  ctx.lineTo(w * 0.7, horizonY - h * 0.07)
  ctx.lineTo(w * 0.9, horizonY - h * 0.16)
  ctx.lineTo(w, horizonY - h * 0.02)
  ctx.lineTo(w, horizonY)
  ctx.closePath()
  ctx.fill()

  // Ground plane
  const ground = ctx.createLinearGradient(0, horizonY, 0, h)
  ground.addColorStop(
    0,
    rgbCss(
      keyLerp(
        [
          [0, hexToRgb("#1E2740")],
          [0.5, hexToRgb("#2A2438")],
          [1, hexToRgb("#0D111C")],
        ],
        t,
      ),
    ),
  )
  ground.addColorStop(1, "#07090F")
  ctx.fillStyle = ground
  ctx.fillRect(0, horizonY, w, h - horizonY)

  // Perspective grid with approach zoom
  const zoom = 1 + t * 0.9
  const vpx = w / 2
  const vpy = horizonY - h * 0.05
  const gridColor = `rgba(120, 160, 230, ${0.1 - t * 0.045})`
  ctx.strokeStyle = gridColor
  ctx.lineWidth = 1
  // Radial lines
  for (let a = -70; a <= 70; a += 7) {
    const rad = (a * Math.PI) / 180
    ctx.beginPath()
    ctx.moveTo(vpx, vpy)
    ctx.lineTo(vpx + Math.tan(rad) * h * 1.6, h + 10)
    ctx.stroke()
  }
  // Horizontal lines
  for (let k = 1; k <= 9; k++) {
    const u = 1 - 1 / (1 + k * 0.28 * zoom)
    const y = horizonY + u * (h - horizonY) * 1.15
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  // The villa grows toward the camera
  const scale = 0.5 + t * 1.05
  drawVilla(ctx, vpx, horizonY + 26, scale, t)

  // Subtle aerial haze band at horizon
  const haze = ctx.createLinearGradient(
    0,
    horizonY - h * 0.08,
    0,
    horizonY + h * 0.08,
  )
  haze.addColorStop(
    0,
    rgbCss(
      keyLerp(
        [
          [0, hexToRgb("#5C6C8C")],
          [0.5, hexToRgb("#E0895A")],
          [1, hexToRgb("#1C2438")],
        ],
        t,
      ),
      0,
    ),
  )
  haze.addColorStop(
    0.5,
    rgbCss(
      keyLerp(
        [
          [0, hexToRgb("#5C6C8C")],
          [0.5, hexToRgb("#E0895A")],
          [1, hexToRgb("#1C2438")],
        ],
        t,
      ),
      0.55,
    ),
  )
  haze.addColorStop(
    1,
    rgbCss(
      keyLerp(
        [
          [0, hexToRgb("#5C6C8C")],
          [0.5, hexToRgb("#E0895A")],
          [1, hexToRgb("#1C2438")],
        ],
        t,
      ),
      0,
    ),
  )
  ctx.fillStyle = haze
  ctx.fillRect(0, horizonY - h * 0.08, w, h * 0.16)

  // Vignette
  const vig = ctx.createRadialGradient(
    w / 2,
    h / 2,
    h * 0.35,
    w / 2,
    h / 2,
    h * 0.95,
  )
  vig.addColorStop(0, "rgba(0,0,0,0)")
  vig.addColorStop(1, "rgba(0,0,0,0.42)")
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, w, h)
}

function blobType(): string {
  const canvas = document.createElement("canvas")
  canvas.width = 2
  canvas.height = 2
  const blob = canvas.toDataURL("image/webp")
  return blob.startsWith("data:image/webp") ? "image/webp" : "image/png"
}

async function canvasToImage(
  canvas: HTMLCanvasElement,
  type: string,
): Promise<HTMLImageElement> {
  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, type, 0.85),
  )
  if (!blob) throw new Error("Could not encode frame image.")
  const url = URL.createObjectURL(blob)
  const img = new Image()
  img.src = url
  await img.decode()
  return img
}

export async function generateSampleFrames(
  options: SampleOptions,
): Promise<FramesSource> {
  const { frameCount, width, height, onProgress } = options
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D is not supported in this browser.")

  const rand = mulberry32(1337)
  const stars: Array<[number, number, number]> = Array.from(
    { length: 70 },
    () => [rand() * width, rand() * height * 0.55, 0.25 + rand() * 0.75],
  )

  const type = blobType()
  const blobUrls: string[] = []
  const loaded = new Map<number, HTMLImageElement>()

  for (let i = 0; i < frameCount; i++) {
    const t = frameCount === 1 ? 0 : i / (frameCount - 1)
    ctx.clearRect(0, 0, width, height)
    drawScene(ctx, width, height, t, stars)
    const img = await canvasToImage(canvas, type)
    blobUrls.push(img.src)
    loaded.set(i, img)
    onProgress?.(i + 1, frameCount)
    if (i % 6 === 5) await new Promise((resolve) => setTimeout(resolve, 0))
  }

  const source: FramesSource = {
    frameCount,
    width,
    height,
    async getFrame(index) {
      if (index < 0 || index >= frameCount) return null
      const cached = loaded.get(index)
      if (cached) return cached
      const img = new Image()
      img.src = blobUrls[index]
      await img.decode()
      loaded.set(index, img)
      return img
    },
    hasFrame(index) {
      return loaded.has(index)
    },
    async preload(start, end) {
      const pending: Array<Promise<void>> = []
      for (let i = start; i <= end && i < frameCount; i++) {
        if (!loaded.has(i)) {
          pending.push(source.getFrame(i).then(() => undefined))
        }
      }
      await Promise.all(pending)
    },
    destroy() {
      blobUrls.forEach((url) => URL.revokeObjectURL(url))
      loaded.clear()
    },
  }

  return source
}
