import { useCallback, useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Iris from "@/components/Iris"
import ScrollShowcase from "@/showcase/ScrollShowcase"
import { generateSampleFrames } from "@/showcase/sampleFrames"
import {
  extractFramesFromVideo,
  ValidationError,
  DEFAULT_TARGET_FRAMES,
} from "@/showcase/videoExtractor"
import type {
  FramesSource,
  OverlayConfig,
  OverlayStyle,
  OverlayStylePreset,
  ShowcaseProgress,
} from "@/showcase/types"

type Page = string
interface Props {
  navigate: (p: Page) => void
}

const SAMPLE_WIDTH = 1280
const SAMPLE_HEIGHT = 720

const POSITIONS: Array<OverlayConfig["position"]> = [
  "top-left",
  "top-center",
  "top-right",
  "center-left",
  "center-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]

const STYLES: Array<OverlayStyle> = ["headline", "caption", "price", "chip"]

interface PresetOption {
  value: OverlayStylePreset
  label: string
}

const PRESET_OPTIONS: PresetOption[] = [
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
  { value: "luxury", label: "Luxury" },
  { value: "blueprint", label: "Blueprint" },
  { value: "lifestyle", label: "Lifestyle" },
]

const VIEWPORT_WIDTHS = [
  { id: "full", label: "Desktop" },
  { id: "768", label: "768" },
  { id: "390", label: "390" },
  { id: "375", label: "375" },
] as const

type ViewportWidth = typeof VIEWPORT_WIDTHS[number]["id"]

function uid(): string {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `ov-${Math.random().toString(36).slice(2)}`
}

const DEFAULT_OVERLAYS: OverlayConfig[] = [
  {
    id: uid(),
    text: "Harbor House",
    startProgress: 0.05,
    endProgress: 0.3,
    position: "bottom-left",
    style: "headline",
  },
  {
    id: uid(),
    text: "$1,450,000",
    startProgress: 0.34,
    endProgress: 0.6,
    position: "bottom-right",
    style: "price",
  },
  {
    id: uid(),
    text: "5 Bed · 4 Bath · 2,400 sqm plot · Completed 2026",
    startProgress: 0.6,
    endProgress: 0.85,
    position: "top-left",
    style: "caption",
  },
  {
    id: uid(),
    text: "OPEN HOUSE · SAT 10AM",
    startProgress: 0.78,
    endProgress: 0.98,
    position: "bottom-center",
    style: "chip",
  },
]

function rangeSlider(
  label: string,
  value: number,
  min: number,
  max: number,
  step: number,
  onChange: (v: number) => void,
  format: (v: number) => string,
  onRelease?: () => void,
) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        flex: 1,
        minWidth: 140,
      }}
    >
      <span
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 11,
          color: "#8B9099",
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        <span>{label}</span>
        <span style={{ color: "#C9793A" }}>{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onRelease}
        onKeyUp={onRelease}
        style={{ accentColor: "#C9793A", width: "100%", cursor: "pointer" }}
      />
    </label>
  )
}

export default function Showcase({ navigate }: Props) {
  const [source, setSource] = useState<FramesSource | null>(null)
  const [sourceLabel, setSourceLabel] = useState("Sample frames")
  const [frameCount, setFrameCount] = useState(90)
  const [pxPerFrame, setPxPerFrame] = useState(12)
  const [preset, setPreset] = useState<OverlayStylePreset>("minimal")
  const [overlays, setOverlays] = useState<OverlayConfig[]>(DEFAULT_OVERLAYS)
  const [forcedProgress, setForcedProgress] = useState<number | null>(null)
  const [hud, setHud] = useState<ShowcaseProgress>({
    progress: 0,
    frameIndex: 0,
    loadedCount: 0,
    totalFrames: 90,
  })
  const [viewportWidth, setViewportWidth] = useState<ViewportWidth>("full")
  const [busy, setBusy] = useState<{
    label: string
    done: number
    total: number
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scrubbing, setScrubbing] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const generationCounter = useRef(0)

  const generateSample = useCallback(async (count: number) => {
    const token = ++generationCounter.current
    abortRef.current?.abort()
    setError(null)
    setSource(null)
    setBusy({ label: "Rendering sample frames", done: 0, total: count })
    try {
      const src = await generateSampleFrames({
        frameCount: count,
        width: SAMPLE_WIDTH,
        height: SAMPLE_HEIGHT,
        onProgress: (done, total) => {
          if (generationCounter.current === token)
            setBusy({ label: "Rendering sample frames", done, total })
        },
      })
      if (generationCounter.current !== token) {
        src.destroy?.()
        return
      }
      setSource(src)
      setSourceLabel("Sample frames")
      setFrameCount(count)
      setBusy(null)
      setHud({ progress: 0, frameIndex: 0, loadedCount: 0, totalFrames: count })
      setForcedProgress(null)
    } catch (e) {
      if (generationCounter.current === token) {
        setBusy(null)
        setError(
          e instanceof Error ? e.message : "Could not render sample frames.",
        )
      }
    }
  }, [])

  useEffect(() => {
    void generateSample(90)
    return () => {
      abortRef.current?.abort()
      generationCounter.current++
    }
  }, [generateSample])

  const handleFile = useCallback(async (file: File) => {
    setError(null)
    setSource(null)
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setBusy({
      label: "Extracting frames",
      done: 0,
      total: DEFAULT_TARGET_FRAMES,
    })
    try {
      const result = await extractFramesFromVideo(
        file,
        DEFAULT_TARGET_FRAMES,
        (done, total) => setBusy({ label: "Extracting frames", done, total }),
        controller.signal,
      )
      setSource(result.source)
      setSourceLabel(file.name)
      setFrameCount(result.source.frameCount)
      setBusy(null)
      setHud({
        progress: 0,
        frameIndex: 0,
        loadedCount: 0,
        totalFrames: result.source.frameCount,
      })
      setForcedProgress(null)
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return
      const message =
        e instanceof ValidationError
          ? e.message
          : "Extraction failed. The video may be corrupted or encoded in an unsupported codec."
      setBusy(null)
      setError(message)
    }
  }, [])

  const onProgress = useCallback(
    (p: ShowcaseProgress) => {
      if (!scrubbing) setHud(p)
    },
    [scrubbing],
  )

  const updateOverlay = useCallback(
    (id: string, patch: Partial<OverlayConfig>) => {
      setOverlays((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...patch } : o)),
      )
    },
    [],
  )

  const showTrack = viewportWidth === "full"
  const trackWidth = showTrack ? "100%" : `${viewportWidth}px`

  return (
    <div
      style={{
        background: "#0D0F14",
        color: "#F2F0EA",
        minHeight: "100vh",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Top bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 300,
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "0 24px",
          height: 60,
          background: "rgba(13,15,20,0.92)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(242,240,234,0.08)",
        }}
      >
        <button
          onClick={() => navigate("marketing")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "none",
            border: "none",
            color: "#8B9099",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "'Inter', system-ui, sans-serif",
          }}
        >
          <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>
            ‹
          </span>{" "}
          Back
        </button>
        <span
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontSize: 17,
            fontWeight: 500,
          }}
        >
          PreViz
        </span>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: "#3EA39A",
            letterSpacing: "0.08em",
          }}
        >
          PHASE 1 · SCROLL-SCRUB ENGINE
        </span>
        <div style={{ flex: 1 }} />
        <select
          value={preset}
          onChange={(e) => setPreset(e.target.value as OverlayStylePreset)}
          style={selectStyle}
          aria-label="Overlay style preset"
        >
          {PRESET_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: "8px 16px",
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
          Upload video
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void handleFile(file)
            e.target.value = ""
          }}
        />
      </header>

      {/* Control strip */}
      <div
        style={{
          padding: "14px 24px",
          borderBottom: "1px solid rgba(242,240,234,0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            {[60, 90, 120].map((count) => (
              <button
                key={count}
                onClick={() => void generateSample(count)}
                style={{
                  padding: "6px 12px",
                  background:
                    frameCount === count && sourceLabel === "Sample frames"
                      ? "rgba(201,121,58,0.16)"
                      : "transparent",
                  border: `1px solid ${
                    frameCount === count && sourceLabel === "Sample frames"
                      ? "rgba(201,121,58,0.5)"
                      : "rgba(242,240,234,0.12)"
                  }`,
                  borderRadius: 6,
                  color:
                    frameCount === count && sourceLabel === "Sample frames"
                      ? "#F2F0EA"
                      : "#8B9099",
                  fontSize: 12,
                  cursor: "pointer",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
                title={`Regenerate sample with ${count} frames`}
              >
                {count}f
              </button>
            ))}
          </div>
          {rangeSlider(
            "PX / FRAME",
            pxPerFrame,
            8,
            15,
            1,
            setPxPerFrame,
            (v) => `${v}px`,
          )}
          {rangeSlider(
            "SCRUB",
            Math.round((hud.progress ?? 0) * 1000),
            0,
            1000,
            1,
            (v) => setForcedProgress(v / 1000),
            (v) => `${(v / 10).toFixed(1)}%`,
            () => setForcedProgress(null),
          )}
          <div style={{ display: "flex", gap: 6 }}>
            {VIEWPORT_WIDTHS.map((w) => (
              <button
                key={w.id}
                onClick={() => setViewportWidth(w.id)}
                style={{
                  padding: "6px 12px",
                  background:
                    viewportWidth === w.id
                      ? "rgba(62,163,154,0.16)"
                      : "transparent",
                  border: `1px solid ${
                    viewportWidth === w.id
                      ? "rgba(62,163,154,0.5)"
                      : "rgba(242,240,234,0.12)"
                  }`,
                  borderRadius: 6,
                  color: viewportWidth === w.id ? "#F2F0EA" : "#8B9099",
                  fontSize: 12,
                  cursor: "pointer",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {w.label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              fontSize: 12,
              color: "#8B9099",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {source ? (
              <span>
                {sourceLabel} · {source.frameCount}f · {frameCount * pxPerFrame}
                px scroll
              </span>
            ) : (
              <span>{sourceLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* HUD readout */}
      <div
        style={{
          padding: "10px 24px",
          borderBottom: "1px solid rgba(242,240,234,0.08)",
          display: "flex",
          gap: 28,
          fontSize: 12,
          fontFamily: "'JetBrains Mono', monospace",
          color: "#8B9099",
        }}
      >
        <span>
          FRAME{" "}
          <span style={{ color: "#F2F0EA" }}>
            {hud.frameIndex}/{hud.totalFrames}
          </span>
        </span>
        <span>
          PROGRESS{" "}
          <span style={{ color: "#F2F0EA" }}>
            {(hud.progress * 100).toFixed(1)}%
          </span>
        </span>
        <span>
          LOADED{" "}
          <span style={{ color: "#F2F0EA" }}>
            {hud.loadedCount}/{hud.totalFrames}
          </span>
        </span>
        <span style={{ marginLeft: "auto", color: "#3EA39A" }}>
          {source
            ? "SCROLL to scrub · or drag the scrub slider"
            : "PREPARING SOURCE…"}
        </span>
      </div>

      {/* Busy / error banners */}
      {busy && (
        <div
          role="status"
          aria-live="polite"
          style={{
            padding: "24px",
            borderBottom: "1px solid rgba(242,240,234,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <Iris
            size={30}
            progress={busy.total > 0 ? busy.done / busy.total : 0.4}
            spinning
          />
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              color: "#F2F0EA",
            }}
          >
            {busy.label} {busy.done}/{busy.total}
          </span>
          <span
            style={{
              width: 220,
              height: 4,
              borderRadius: 2,
              background: "rgba(242,240,234,0.1)",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                display: "block",
                height: "100%",
                width: `${
                  busy.total > 0 ? (busy.done / busy.total) * 100 : 0
                }%`,
                background: "#C9793A",
                transition: "width 0.15s ease",
              }}
            />
          </span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid rgba(201,121,58,0.4)",
            background: "rgba(201,121,58,0.08)",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span style={{ flex: 1, fontSize: 13, color: "#F2F0EA" }}>
            {error}
          </span>
          <button
            onClick={() => {
              setError(null)
              if (sourceLabel === "Sample frames")
                void generateSample(frameCount)
              else fileInputRef.current?.click()
            }}
            style={{
              padding: "7px 14px",
              background: "#C9793A",
              border: "none",
              borderRadius: 6,
              color: "#F2F0EA",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Showcase */}
      <div
        style={{
          background: "#0D0F14",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: trackWidth,
            maxWidth: showTrack ? undefined : trackWidth,
            minWidth: 320,
          }}
        >
          {source ? (
            <ScrollShowcase
              source={source}
              config={{
                frameCount,
                pxPerFrame,
                overlayStylePreset: preset,
                overlays,
              }}
              forcedProgress={forcedProgress}
              onProgress={onProgress}
            />
          ) : (
            <div
              style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Iris size={40} progress={0.4} spinning />
            </div>
          )}
        </div>
      </div>

      {/* Overlay editor */}
      <section
        style={{ padding: "48px 24px", maxWidth: 960, margin: "0 auto" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <h2
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontSize: 24,
              fontWeight: 500,
              margin: 0,
            }}
          >
            Overlay timeline
          </h2>
          <span
            style={{
              fontSize: 11,
              color: "#8B9099",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            DRAG MARKERS TO PLACE TEXT · FADE 5% IN / OUT
          </span>
        </div>
        <p
          style={{
            fontSize: 13,
            color: "#8B9099",
            margin: "0 0 24px",
            lineHeight: 1.6,
          }}
        >
          Text renders as crisp HTML over the canvas — editing never requires
          re-processing frames. Preview live by scrubbing the slider above.
        </p>

        {overlays.length === 0 && (
          <div
            style={{
              padding: "40px",
              border: "1px dashed rgba(242,240,234,0.15)",
              borderRadius: 10,
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontSize: 18,
                color: "#F2F0EA",
                margin: "0 0 8px",
              }}
            >
              No overlays yet
            </p>
            <p style={{ fontSize: 13, color: "#8B9099", margin: "0 0 16px" }}>
              Add your first overlay to place text on the timeline.
            </p>
            <button
              onClick={() =>
                setOverlays((prev) => [
                  ...prev,
                  {
                    id: uid(),
                    text: "New overlay",
                    startProgress: 0.3,
                    endProgress: 0.5,
                    position: "bottom-left",
                    style: "caption",
                  },
                ])
              }
              style={addButtonStyle}
            >
              + Add overlay
            </button>
          </div>
        )}

        {overlays.map((o, idx) => (
          <div
            key={o.id}
            style={{
              padding: "20px 0",
              borderBottom: "1px solid rgba(242,240,234,0.08)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: "#3EA39A",
                  width: 24,
                }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <input
                value={o.text}
                onChange={(e) => updateOverlay(o.id, { text: e.target.value })}
                placeholder="Overlay text"
                aria-label={`Overlay ${idx + 1} text`}
                style={{
                  flex: 1,
                  background: "#1C1F24",
                  border: "1px solid rgba(242,240,234,0.12)",
                  borderRadius: 6,
                  padding: "9px 12px",
                  color: "#F2F0EA",
                  fontSize: 13,
                  fontFamily: "'Inter', system-ui, sans-serif",
                }}
              />
              <select
                value={o.position}
                onChange={(e) =>
                  updateOverlay(o.id, {
                    position: e.target.value as OverlayConfig["position"],
                  })
                }
                aria-label={`Overlay ${idx + 1} position`}
                style={selectStyle}
              >
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={o.style}
                onChange={(e) =>
                  updateOverlay(o.id, { style: e.target.value as OverlayStyle })
                }
                aria-label={`Overlay ${idx + 1} style`}
                style={selectStyle}
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  setOverlays((prev) => prev.filter((x) => x.id !== o.id))
                }
                aria-label={`Delete overlay ${idx + 1}`}
                style={{
                  background: "none",
                  border: "1px solid rgba(242,240,234,0.12)",
                  borderRadius: 6,
                  color: "#8B9099",
                  fontSize: 14,
                  cursor: "pointer",
                  padding: "6px 10px",
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: "flex", gap: 24, paddingLeft: 36 }}>
              {rangeSlider(
                "START",
                Math.round(o.startProgress * 100),
                0,
                100,
                1,
                (v) => updateOverlay(o.id, { startProgress: v / 100 }),
                (v) => `${v}%`,
              )}
              {rangeSlider(
                "END",
                Math.round(o.endProgress * 100),
                0,
                100,
                1,
                (v) => updateOverlay(o.id, { endProgress: v / 100 }),
                (v) => `${v}%`,
              )}
              <div style={{ display: "flex", alignItems: "flex-end", flex: 1 }}>
                <span
                  style={{
                    fontSize: 11,
                    color: "#8B9099",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  SHOWS {((o.endProgress - o.startProgress) * 100) | 0}% OF THE
                  SCROLL
                </span>
              </div>
            </div>
          </div>
        ))}

        {overlays.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <button
              onClick={() =>
                setOverlays((prev) => [
                  ...prev,
                  {
                    id: uid(),
                    text: "New overlay",
                    startProgress: 0.3,
                    endProgress: 0.5,
                    position: "bottom-left",
                    style: "caption",
                  },
                ])
              }
              style={addButtonStyle}
            >
              + Add overlay
            </button>
          </div>
        )}
      </section>

      {/* Verification checklist */}
      <section
        style={{
          padding: "48px 24px 80px",
          maxWidth: 960,
          margin: "0 auto",
          borderTop: "1px solid rgba(242,240,234,0.08)",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: "#3EA39A",
            letterSpacing: "0.1em",
            marginBottom: 16,
          }}
        >
          VERIFY BEFORE PHASE 2
        </div>
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            fontSize: 13,
            color: "#8B9099",
            lineHeight: 1.6,
          }}
        >
          <li>
            · Scroll feels frame-locked: no stutter, no drift, image stays
            pinned while text fades in/out.
          </li>
          <li>
            · Try the 375px width toggle — then open on a real phone via the
            preview URL and confirm again.
          </li>
          <li>
            · Drag the scrub slider: frames change 1:1 and overlays fade over
            the first/last 5% of their range.
          </li>
          <li>
            · Switch style presets and confirm the overlay typography changes
            visibly.
          </li>
          <li>
            · Test on Safari (mobile + desktop) — sticky positioning and canvas
            are the known weak points.
          </li>
        </ul>
      </section>

      <footer
        style={{
          padding: "20px 24px",
          borderTop: "1px solid rgba(242,240,234,0.08)",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "#8B9099",
        }}
      >
        <span>PreViz · Core mechanic prototype</span>
        <span>No backend · sample frames are procedurally generated WebP</span>
      </footer>
    </div>
  )
}

const selectStyle: CSSProperties = {
  background: "#1C1F24",
  border: "1px solid rgba(242,240,234,0.12)",
  borderRadius: 6,
  padding: "8px 10px",
  color: "#F2F0EA",
  fontSize: 13,
  cursor: "pointer",
  fontFamily: "'Inter', system-ui, sans-serif",
}

const addButtonStyle: CSSProperties = {
  padding: "9px 16px",
  background: "transparent",
  border: "1px solid rgba(201,121,58,0.5)",
  borderRadius: 6,
  color: "#F2F0EA",
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "'Inter', system-ui, sans-serif",
}
