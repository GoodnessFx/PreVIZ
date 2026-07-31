export type OverlayPosition = "top-left" | "top-center" | "top-right" | "center-left" | "center-right" | "bottom-left" | "bottom-center" | "bottom-right"

export type OverlayStyle = "headline" | "caption" | "price" | "chip"

export type OverlayStylePreset = "minimal" | "bold" | "luxury" | "blueprint" | "lifestyle"

export interface OverlayConfig {
  id: string
  text: string
  startProgress: number
  endProgress: number
  position: OverlayPosition
  style: OverlayStyle
}

export interface ShowcaseConfig {
  frameCount: number
  pxPerFrame: number
  overlayStylePreset: OverlayStylePreset
  overlays: OverlayConfig[]
}

export interface FramesSource {
  readonly frameCount: number
  readonly width: number
  readonly height: number
  getFrame(index: number): Promise<HTMLImageElement | null>
  hasFrame(index: number): boolean
  preload(start: number, end: number): Promise<void>
  destroy?(): void
}

export interface ShowcaseProgress {
  progress: number
  frameIndex: number
  loadedCount: number
  totalFrames: number
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function fadeAlpha(
  progress: number,
  start: number,
  end: number,
  fade: number,
): number {
  if (progress < start || progress > end) return 0
  const inRange = Math.min(1, (progress - start) / (fade * (end - start)))
  const outRange = Math.min(1, (end - progress) / (fade * (end - start)))
  return Math.min(inRange, outRange)
}
