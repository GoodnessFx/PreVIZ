import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Iris from "@/components/Iris"
import { overlayStyle, POSITION_CSS, presetTheme } from "./overlayStyles"
import {
  clamp,
  fadeAlpha,
  type FramesSource,
  type ShowcaseConfig,
  type ShowcaseProgress,
} from "./types"

const INITIAL_LOAD_FRACTION = 0.2
const LOOKAHEAD = 24
const CACHE_BEHIND = 20
const FADE_WINDOW = 0.05
const MAX_DPR = 2

export interface ScrollShowcaseProps {
  source: FramesSource | null
  config: ShowcaseConfig
  forcedProgress?: number | null
  onProgress?: (p: ShowcaseProgress) => void
  className?: string
}

type Phase = "loading" | "ready" | "error"

export default function ScrollShowcase({
  source,
  config,
  forcedProgress,
  onProgress,
  className,
}: ScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayElsRef = useRef(new Map<string, HTMLDivElement>())
  const cacheRef = useRef(new Map<number, HTMLImageElement>())
  const loadedCountRef = useRef(0)
  const frameIndexRef = useRef(-1)
  const hudIndexRef = useRef(-1)
  const tickingRef = useRef(false)
  const desiredIndexRef = useRef(0)
  const renderTickRef = useRef<() => void>(() => {})
  const configRef = useRef(config)
  const forcedProgressRef = useRef(forcedProgress ?? null)
  const onProgressRef = useRef(onProgress)

  const [phase, setPhase] = useState<Phase>("loading")
  const [loadState, setLoadState] = useState({ loaded: 0, total: 0 })
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  configRef.current = config
  forcedProgressRef.current = forcedProgress ?? null
  onProgressRef.current = onProgress

  const trackHeight = useMemo(
    () => Math.max(1, config.frameCount) * config.pxPerFrame,
    [config.frameCount, config.pxPerFrame],
  )

  const emitProgress = useCallback((progress: number, frameIndex: number) => {
    const total = configRef.current.frameCount
    onProgressRef.current?.({
      progress,
      frameIndex,
      loadedCount: loadedCountRef.current,
      totalFrames: total,
    })
  }, [])

  const syncLoadedHud = useCallback(() => {
    setLoadState((prev) => {
      const next = loadedCountRef.current
      if (next === prev.loaded) return prev
      return { loaded: next, total: configRef.current.frameCount }
    })
  }, [])

  const drawFrame = useCallback((index: number): boolean => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    const img = cacheRef.current.get(index)
    if (!canvas || !ctx || !img) return false
    const cw = canvas.clientWidth
    const ch = canvas.clientHeight
    if (cw === 0 || ch === 0) return false

    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
    const sw = cw / scale
    const sh = ch / scale
    const sx = (img.naturalWidth - sw) / 2
    const sy = (img.naturalHeight - sh) / 2
    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)
    frameIndexRef.current = index
    return true
  }, [])

  const drawNearestLoaded = useCallback(
    (index: number): boolean => {
      for (let i = index; i >= 0; i--) {
        if (drawFrame(i)) return true
      }
      return false
    },
    [drawFrame],
  )

  const loadFrames = useCallback(
    async (start: number, end: number) => {
      const src = source
      if (!src) return
      let newFrameLoaded = false
      for (
        let i = Math.max(0, start);
        i <= Math.min(end, src.frameCount - 1);
        i++
      ) {
        if (cacheRef.current.has(i)) continue
        try {
          const img = await src.getFrame(i)
          if (img) {
            cacheRef.current.set(i, img)
            loadedCountRef.current = Math.max(
              loadedCountRef.current,
              Math.min(i + 1, src.frameCount),
            )
            if (i === desiredIndexRef.current && i !== frameIndexRef.current)
              newFrameLoaded = true
          }
        } catch {
          if (loadedCountRef.current === 0) {
            setPhase("error")
            setErrorMessage(
              `Could not load frame ${i + 1} of ${src.frameCount}.`,
            )
          }
        }
      }
      syncLoadedHud()
      if (newFrameLoaded) requestAnimationFrame(renderTickRef.current)
    },
    [source, syncLoadedHud],
  )

  const evictBehind = useCallback((index: number) => {
    const cache = cacheRef.current
    for (const key of Array.from(cache.keys())) {
      if (key < index - CACHE_BEHIND) {
        const img = cache.get(key)
        if (img) img.src = ""
        cache.delete(key)
      }
    }
  }, [])

  const ensureLoaded = useCallback(
    (index: number) => {
      const total = configRef.current.frameCount
      const end = Math.min(index + LOOKAHEAD, total - 1)
      const missing: number[] = []
      for (let i = index; i <= end; i++) {
        if (!cacheRef.current.has(i)) missing.push(i)
      }
      if (missing.length > 0)
        void loadFrames(missing[0], missing[missing.length - 1])
      evictBehind(index)
    },
    [loadFrames, evictBehind],
  )

  const updateOverlays = useCallback((progress: number) => {
    const els = overlayElsRef.current
    if (els.size === 0) return
    for (const overlay of configRef.current.overlays) {
      const el = els.get(overlay.id)
      if (!el) continue
      const alpha = fadeAlpha(
        progress,
        overlay.startProgress,
        overlay.endProgress,
        FADE_WINDOW,
      )
      if (el.style.opacity !== String(alpha)) el.style.opacity = String(alpha)
      el.style.visibility = alpha <= 0 ? "hidden" : "visible"
    }
  }, [])

  const renderTick = useCallback(() => {
    const container = containerRef.current
    const viewport = viewportRef.current
    if (!container || !viewport) return

    let progress: number
    if (forcedProgressRef.current != null) {
      progress = clamp(forcedProgressRef.current, 0, 1)
    } else {
      const rect = container.getBoundingClientRect()
      const range = container.offsetHeight - viewport.offsetHeight
      progress = range > 0 ? clamp(-rect.top / range, 0, 1) : 0
    }

    const total = configRef.current.frameCount
    const index = Math.round(progress * (total - 1))
    desiredIndexRef.current = index

    ensureLoaded(index)

    if (index !== frameIndexRef.current) {
      if (!drawFrame(index)) {
        drawNearestLoaded(index)
      }
    }

    updateOverlays(progress)

    if (index !== hudIndexRef.current) {
      hudIndexRef.current = index
      emitProgress(progress, index)
    }
  }, [drawFrame, drawNearestLoaded, emitProgress, ensureLoaded, updateOverlays])

  renderTickRef.current = renderTick

  const onScroll = useCallback(() => {
    if (tickingRef.current) return
    tickingRef.current = true
    requestAnimationFrame(() => {
      tickingRef.current = false
      renderTick()
    })
  }, [renderTick])

  // Reset + initial preload whenever the frame source changes.
  useEffect(() => {
    cacheRef.current.forEach((img) => (img.src = ""))
    cacheRef.current.clear()
    loadedCountRef.current = 0
    frameIndexRef.current = -1
    hudIndexRef.current = -1
    desiredIndexRef.current = 0
    setPhase("loading")
    setErrorMessage(null)
    setLoadState({ loaded: 0, total: config.frameCount })

    if (!source || source.frameCount === 0) return

    const initial = Math.max(
      1,
      Math.ceil(source.frameCount * INITIAL_LOAD_FRACTION),
    )
    void loadFrames(0, initial - 1).then(() => {
      if (loadedCountRef.current > 0) {
        setPhase("ready")
        requestAnimationFrame(() => {
          if (frameIndexRef.current < 0) renderTickRef.current()
        })
      }
    })
  }, [source])

  // Redraw when config or forced progress changes without needing a scroll event.
  useEffect(() => {
    if (phase !== "ready") return
    requestAnimationFrame(renderTick)
  }, [config, forcedProgress, phase, renderTick])

  // Canvas sizing: match the pinned viewport at devicePixelRatio.
  useEffect(() => {
    const viewport = viewportRef.current
    const canvas = canvasRef.current
    if (!viewport || !canvas) return

    let dpr = 1
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const w = Math.round(viewport.clientWidth)
      const h = Math.round(viewport.clientHeight)
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
        const ctx = canvas.getContext("2d")
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.fillStyle = "#0A0C11"
          ctx.fillRect(0, 0, w, h)
        }
        if (frameIndexRef.current >= 0) drawFrame(frameIndexRef.current)
      }
    }

    size()
    const observer = new ResizeObserver(() => {
      size()
      renderTick()
    })
    observer.observe(viewport)
    window.addEventListener("resize", size)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", size)
    }
  }, [drawFrame, renderTick])

  useEffect(() => {
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("touchmove", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("touchmove", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [onScroll])

  const theme = presetTheme(config.overlayStylePreset)

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: "relative", height: trackHeight }}
      data-pvz-preset={config.overlayStylePreset}
    >
      <div
        ref={viewportRef}
        className="pvz-viewport"
        style={{
          position: "sticky",
          top: 0,
          overflow: "hidden",
          background: "#0A0C11",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
          }}
        />

        {/* Overlay layer */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {config.overlays.map((overlay) => {
            const pos = POSITION_CSS[overlay.position]
            const isChip = overlay.style === "chip"
            return (
              <div
                key={overlay.id}
                ref={(el) => {
                  if (el) overlayElsRef.current.set(overlay.id, el)
                  else overlayElsRef.current.delete(overlay.id)
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  justifyContent: pos.justifyContent,
                  alignItems: pos.alignItems,
                  padding: "clamp(20px, 5vw, 56px)",
                  opacity: 0,
                  visibility: "hidden",
                  transition: "none",
                }}
              >
                <div
                  style={{
                    ...overlayStyle(overlay.style, config.overlayStylePreset),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 10,
                    maxWidth: "min(680px, 82vw)",
                    background: isChip
                      ? "transparent"
                      : `linear-gradient(180deg, rgba(6,8,12,${theme.scrimOpacity}) 0%, rgba(6,8,12,${theme.scrimOpacity * 0.82}) 100%)`,
                    borderRadius: isChip ? 0 : 8,
                    padding: isChip ? 0 : "14px 20px",
                    backdropFilter: isChip ? "none" : "blur(3px)",
                  }}
                >
                  {theme.rule && !isChip && (
                    <span
                      aria-hidden="true"
                      style={{
                        display: "block",
                        width: 44,
                        height: 3,
                        background: theme.accent,
                        borderRadius: 2,
                        marginBottom: 4,
                      }}
                    />
                  )}
                  <span>{overlay.text}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Static fallback for screen readers / no-JS */}
        <ul className="pvz-sr-only">
          {config.overlays.map((overlay) => (
            <li key={overlay.id}>{overlay.text}</li>
          ))}
        </ul>

        {/* Loading */}
        {phase === "loading" && (
          <div
            role="status"
            aria-live="polite"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              background: "rgba(10,12,17,0.92)",
              zIndex: 5,
            }}
          >
            <Iris
              size={44}
              progress={
                loadState.total > 0 ? loadState.loaded / loadState.total : 0.4
              }
              spinning
            />
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                color: "#8B9099",
                letterSpacing: "0.1em",
              }}
            >
              {loadState.total > 0
                ? `LOADING FRAMES ${Math.min(loadState.loaded, loadState.total)}/${loadState.total}`
                : "LOADING FRAMES"}
            </span>
          </div>
        )}

        {/* Error */}
        {phase === "error" && errorMessage && (
          <div
            role="alert"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              background: "rgba(10,12,17,0.95)",
              padding: 32,
              textAlign: "center",
              zIndex: 6,
            }}
          >
            <span
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontSize: 22,
                color: "#F2F0EA",
              }}
            >
              The preview could not be loaded.
            </span>
            <span
              style={{
                fontSize: 13,
                color: "#8B9099",
                maxWidth: 420,
                lineHeight: 1.6,
              }}
            >
              {errorMessage}
            </span>
            <button
              onClick={() => {
                cacheRef.current.forEach((img) => (img.src = ""))
                cacheRef.current.clear()
                loadedCountRef.current = 0
                desiredIndexRef.current = 0
                setPhase("loading")
                setErrorMessage(null)
                if (source) {
                  const initial = Math.max(
                    1,
                    Math.ceil(source.frameCount * INITIAL_LOAD_FRACTION),
                  )
                  void loadFrames(0, initial - 1).then(() => {
                    if (loadedCountRef.current > 0) {
                      setPhase("ready")
                      requestAnimationFrame(() => renderTickRef.current())
                    }
                  })
                }
              }}
              style={{
                marginTop: 4,
                padding: "10px 22px",
                background: "#C9793A",
                border: "none",
                borderRadius: 6,
                color: "#F2F0EA",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'Inter', system-ui, sans-serif",
              }}
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
