import type { FramesSource } from "./types"

export const MAX_UPLOAD_MB = 500
export const MAX_DURATION_SEC = 120
export const DEFAULT_TARGET_FRAMES = 90
const MAX_FRAME_WIDTH = 1280

const SUPPORTED_EXTENSIONS = ["mp4", "mov", "m4v", "webm", "ogv"]

export class ValidationError extends Error {
  code: "unsupported_type" | "too_large" | "too_long" | "unreadable"
  constructor(code: ValidationError["code"], message: string) {
    super(message)
    this.name = "ValidationError"
    this.code = code
  }
}

export function validateVideoFile(file: File): void {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (!SUPPORTED_EXTENSIONS.includes(ext) && !file.type.startsWith("video/")) {
    throw new ValidationError(
      "unsupported_type",
      "This file type is not supported. Upload an MP4 or MOV video.",
    )
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new ValidationError(
      "too_large",
      `This file is ${(file.size / 1024 / 1024).toFixed(0)}MB. The maximum upload size is ${MAX_UPLOAD_MB}MB.`,
    )
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${String(s).padStart(2, "0")}`
}

function loadVideo(file: File): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video")
    video.muted = true
    video.playsInline = true
    video.preload = "metadata"
    const url = URL.createObjectURL(file)
    video.src = url
    const onError = () => {
      cleanup()
      reject(
        new ValidationError(
          "unreadable",
          "This video could not be read. The file may be corrupted or encoded in an unsupported codec.",
        ),
      )
    }
    const onMeta = () => {
      cleanup()
      resolve(video)
    }
    const cleanup = () => {
      video.removeEventListener("error", onError)
      video.removeEventListener("loadedmetadata", onMeta)
    }
    video.addEventListener("error", onError, { once: true })
    video.addEventListener("loadedmetadata", onMeta, { once: true })
  })
}

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        video.removeEventListener("seeked", onSeeked)
        window.clearTimeout(timer)
        resolve()
      }
    }
    const onSeeked = () => finish()
    const timer = window.setTimeout(finish, 3000)
    video.addEventListener("seeked", onSeeked)
    try {
      video.currentTime = time
      if (Math.abs(video.currentTime - time) < 0.04) finish()
    } catch {
      finish()
    }
  })
}

function blobType(): string {
  const canvas = document.createElement("canvas")
  canvas.width = 2
  canvas.height = 2
  return canvas.toDataURL("image/webp").startsWith("data:image/webp")
    ? "image/webp"
    : "image/png"
}

export interface ExtractResult {
  source: FramesSource
  durationSec: number
}

export async function extractFramesFromVideo(
  file: File,
  targetFrames: number,
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<ExtractResult> {
  validateVideoFile(file)

  const video = await loadVideo(file)
  const duration = video.duration
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new ValidationError(
      "unreadable",
      "This video could not be read. The file may be corrupted.",
    )
  }
  if (duration > MAX_DURATION_SEC) {
    throw new ValidationError(
      "too_long",
      `This video is ${formatDuration(duration)} long. The maximum length is ${formatDuration(MAX_DURATION_SEC)}.`,
    )
  }

  const frameCount = Math.min(
    targetFrames,
    Math.max(16, Math.floor(duration * 8)),
  )
  const scale = Math.min(1, MAX_FRAME_WIDTH / video.videoWidth)
  const width = Math.max(1, Math.round(video.videoWidth * scale))
  const height = Math.max(1, Math.round(video.videoHeight * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D is not supported in this browser.")

  const type = blobType()
  const blobUrls: string[] = []

  try {
    for (let i = 0; i < frameCount; i++) {
      if (signal?.aborted) {
        throw new DOMException("Extraction cancelled.", "AbortError")
      }
      const time = (i / frameCount) * duration
      await seekTo(video, time)
      ctx.drawImage(video, 0, 0, width, height)
      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, type, 0.85),
      )
      if (!blob) throw new Error("Could not encode extracted frame.")
      blobUrls.push(URL.createObjectURL(blob))
      onProgress?.(i + 1, frameCount)
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  } finally {
    const url = video.src
    if (url.startsWith("blob:")) URL.revokeObjectURL(url)
    video.removeAttribute("src")
    video.load()
  }

  const source: FramesSource = {
    frameCount,
    width,
    height,
    async getFrame(index) {
      if (index < 0 || index >= frameCount) return null
      const img = new Image()
      img.src = blobUrls[index]
      await img.decode()
      return img
    },
    hasFrame() {
      return true
    },
    async preload(start, end) {
      const pending: Array<Promise<void>> = []
      for (let i = start; i <= end && i < frameCount; i++) {
        pending.push(source.getFrame(i).then(() => undefined))
      }
      await Promise.all(pending)
    },
    destroy() {
      blobUrls.forEach((url) => URL.revokeObjectURL(url))
    },
  }

  return { source, durationSec: duration }
}
