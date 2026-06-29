import type { ImageFormat } from './specs'

export interface Transform {
  /** Zoom multiplier on top of the "cover" base scale (1 = fill the frame) */
  zoom: number
  /** Horizontal offset in output pixels (positive = move image right) */
  offsetX: number
  /** Vertical offset in output pixels (positive = move image down) */
  offsetY: number
  /** Rotation in degrees */
  rotation: number
}

/**
 * Backdrop used both behind a subject (after background removal) and to fill any
 * padding when the photo is smaller than the frame:
 * - 'original' keeps the source pixels (white for opaque JPEG)
 * - 'white' / 'blue' fill a solid exam-style colour
 * - 'blur'  fills with a blurred, enlarged copy of the same image
 */
export type BackgroundMode = 'original' | 'white' | 'blue' | 'blur'

export const BG_COLORS: Record<'white' | 'blue', string> = {
  white: '#ffffff',
  blue: '#4c84ff',
}

export interface RenderOptions extends Transform {
  targetW: number
  targetH: number
  /** Solid hex colour to fill behind the photo, or null to keep the original backdrop */
  bgColor: string | null
  /** Attempt to remove a plain light background before compositing the backdrop */
  removeBg: boolean
  format: ImageFormat
}

export const DEFAULT_TRANSFORM: Transform = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
}

/** Load a File into an HTMLImageElement. */
export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

/**
 * Remove a plain, light background from an already-drawn canvas by sampling the
 * four corners and clearing pixels close to that colour. Works best for photos
 * shot against a plain wall — not a substitute for studio editing.
 */
function removeBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ]
  let r = 0
  let g = 0
  let b = 0
  for (const c of corners) {
    r += px[c]
    g += px[c + 1]
    b += px[c + 2]
  }
  r /= corners.length
  g /= corners.length
  b /= corners.length

  const threshold = 60
  for (let i = 0; i < px.length; i += 4) {
    const dr = px[i] - r
    const dg = px[i + 1] - g
    const db = px[i + 2] - b
    const dist = Math.sqrt(dr * dr + dg * dg + db * db)
    if (dist < threshold) {
      // feather the alpha near the edge of the threshold
      px[i + 3] = Math.max(0, Math.min(255, ((dist / threshold) ** 2) * 255))
    }
  }
  ctx.putImageData(data, 0, 0)
}

/** Render the image with the given transform into a target-sized canvas. */
export function renderToCanvas(
  img: HTMLImageElement,
  opts: RenderOptions,
  canvas?: HTMLCanvasElement,
): HTMLCanvasElement {
  const out = canvas ?? document.createElement('canvas')
  out.width = opts.targetW
  out.height = opts.targetH
  const ctx = out.getContext('2d')!
  ctx.clearRect(0, 0, opts.targetW, opts.targetH)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Base "cover" scale so the image always fills the frame, then user zoom.
  const baseScale = Math.max(
    opts.targetW / img.width,
    opts.targetH / img.height,
  )
  const scale = baseScale * opts.zoom
  const drawW = img.width * scale
  const drawH = img.height * scale

  const needsBgWork = opts.removeBg || opts.bgColor

  // Draw the photo (optionally onto a transparent temp layer for bg work).
  const drawPhoto = (target: CanvasRenderingContext2D) => {
    target.save()
    target.translate(opts.targetW / 2 + opts.offsetX, opts.targetH / 2 + opts.offsetY)
    target.rotate((opts.rotation * Math.PI) / 180)
    target.imageSmoothingEnabled = true
    target.imageSmoothingQuality = 'high'
    target.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
    target.restore()
  }

  if (needsBgWork) {
    const temp = document.createElement('canvas')
    temp.width = opts.targetW
    temp.height = opts.targetH
    const tctx = temp.getContext('2d')!
    drawPhoto(tctx)
    if (opts.removeBg) removeBackground(tctx, opts.targetW, opts.targetH)

    // Fill background colour first (JPEG must be opaque → default white).
    const fill = opts.bgColor ?? (opts.format === 'jpeg' ? '#ffffff' : null)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fillRect(0, 0, opts.targetW, opts.targetH)
    }
    ctx.drawImage(temp, 0, 0)
  } else {
    if (opts.format === 'jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, opts.targetW, opts.targetH)
    }
    drawPhoto(ctx)
  }

  return out
}

export interface CompressResult {
  blob: Blob
  quality: number
  sizeKB: number
}

/**
 * Encode a canvas to a Blob trying to hit a target KB range. For JPEG it binary
 * searches the quality. PNG can't be quality-tuned, so we downscale if it is
 * still too big.
 */
export async function compressToTarget(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  maxKB: number,
  minKB = 0,
): Promise<CompressResult> {
  const mime = format === 'png' ? 'image/png' : 'image/jpeg'

  const encode = (c: HTMLCanvasElement, q: number) =>
    new Promise<Blob>((resolve, reject) => {
      c.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
        mime,
        q,
      )
    })

  if (format === 'png') {
    let work = canvas
    let blob = await encode(work, 1)
    // PNG ignores quality; shrink slightly until under the cap.
    while (blob.size / 1024 > maxKB && work.width > 80) {
      const next = document.createElement('canvas')
      next.width = Math.round(work.width * 0.9)
      next.height = Math.round(work.height * 0.9)
      const nctx = next.getContext('2d')!
      nctx.imageSmoothingQuality = 'high'
      nctx.drawImage(work, 0, 0, next.width, next.height)
      work = next
      blob = await encode(work, 1)
    }
    return { blob, quality: 1, sizeKB: +(blob.size / 1024).toFixed(1) }
  }

  // JPEG: binary search quality for the largest size under maxKB.
  let lo = 0.05
  let hi = 0.98
  let best: Blob | null = null
  let bestQ = lo
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2
    const blob = await encode(canvas, mid)
    const kb = blob.size / 1024
    if (kb <= maxKB) {
      best = blob
      bestQ = mid
      lo = mid // try higher quality
    } else {
      hi = mid
    }
  }

  if (!best) {
    // Even the lowest quality exceeds the cap — return the smallest we can.
    best = await encode(canvas, 0.05)
    bestQ = 0.05
  }

  // If we're under the minimum, the image is fine but small — that is allowed.
  void minKB
  return { blob: best, quality: bestQ, sizeKB: +(best.size / 1024).toFixed(1) }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
