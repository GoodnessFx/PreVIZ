import type { CSSProperties } from "react"
import type { OverlayPosition, OverlayStyle, OverlayStylePreset } from "./types"

export interface PresetTheme {
  name: OverlayStylePreset
  fontFamily: string
  accent: string
  textColor: string
  scrimOpacity: number
  headline: {
    fontSize: string
    fontWeight: number
    letterSpacing: string
    textTransform: string
    italic: boolean
  }
  caption: {
    fontSize: string
    fontWeight: number
    letterSpacing: string
    textTransform: string
  }
  price: {
    fontSize: string
    fontWeight: number
    letterSpacing: string
  }
  chip: {
    fontFamily: string
    fontSize: string
    letterSpacing: string
    background: string
    borderColor: string
    borderRadius: string
  }
  rule: boolean
  ruleColor: string
}

export const PRESETS: Record<OverlayStylePreset, PresetTheme> = {
  minimal: {
    name: "minimal",
    fontFamily: "'Inter', system-ui, sans-serif",
    accent: "#F2F0EA",
    textColor: "#F2F0EA",
    scrimOpacity: 0.42,
    headline: {
      fontSize: "clamp(26px, 4vw, 44px)",
      fontWeight: 400,
      letterSpacing: "-0.01em",
      textTransform: "none",
      italic: false,
    },
    caption: {
      fontSize: "clamp(13px, 1.6vw, 16px)",
      fontWeight: 400,
      letterSpacing: "0.02em",
      textTransform: "none",
    },
    price: {
      fontSize: "clamp(22px, 3vw, 36px)",
      fontWeight: 500,
      letterSpacing: "-0.01em",
    },
    chip: {
      fontFamily: "'Inter', system-ui, sans-serif",
      fontSize: "clamp(11px, 1.2vw, 13px)",
      letterSpacing: "0.12em",
      background: "rgba(12, 14, 18, 0.72)",
      borderColor: "rgba(242, 240, 234, 0.28)",
      borderRadius: "100px",
    },
    rule: false,
    ruleColor: "#F2F0EA",
  },
  bold: {
    name: "bold",
    fontFamily: "'Inter', system-ui, sans-serif",
    accent: "#C9793A",
    textColor: "#F2F0EA",
    scrimOpacity: 0.55,
    headline: {
      fontSize: "clamp(32px, 5vw, 64px)",
      fontWeight: 800,
      letterSpacing: "-0.02em",
      textTransform: "uppercase",
      italic: false,
    },
    caption: {
      fontSize: "clamp(13px, 1.6vw, 16px)",
      fontWeight: 600,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
    },
    price: {
      fontSize: "clamp(28px, 4vw, 52px)",
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    chip: {
      fontFamily: "'Inter', system-ui, sans-serif",
      fontSize: "clamp(11px, 1.2vw, 13px)",
      letterSpacing: "0.14em",
      background: "#C9793A",
      borderColor: "#C9793A",
      borderRadius: "4px",
    },
    rule: true,
    ruleColor: "#C9793A",
  },
  luxury: {
    name: "luxury",
    fontFamily: "'Fraunces', Georgia, serif",
    accent: "#D8B878",
    textColor: "#F6F1E7",
    scrimOpacity: 0.5,
    headline: {
      fontSize: "clamp(28px, 4.4vw, 52px)",
      fontWeight: 400,
      letterSpacing: "0.02em",
      textTransform: "none",
      italic: true,
    },
    caption: {
      fontSize: "clamp(12px, 1.5vw, 15px)",
      fontWeight: 400,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
    },
    price: {
      fontSize: "clamp(26px, 3.6vw, 46px)",
      fontWeight: 500,
      letterSpacing: "0.01em",
    },
    chip: {
      fontFamily: "'Fraunces', Georgia, serif",
      fontSize: "clamp(12px, 1.3vw, 14px)",
      letterSpacing: "0.18em",
      background: "rgba(10, 12, 16, 0.7)",
      borderColor: "rgba(216, 184, 120, 0.55)",
      borderRadius: "2px",
    },
    rule: true,
    ruleColor: "#D8B878",
  },
  blueprint: {
    name: "blueprint",
    fontFamily: "'JetBrains Mono', monospace",
    accent: "#3EA39A",
    textColor: "#E8EEF5",
    scrimOpacity: 0.45,
    headline: {
      fontSize: "clamp(24px, 3.6vw, 44px)",
      fontWeight: 500,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      italic: false,
    },
    caption: {
      fontSize: "clamp(12px, 1.4vw, 14px)",
      fontWeight: 400,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
    },
    price: {
      fontSize: "clamp(22px, 3vw, 38px)",
      fontWeight: 500,
      letterSpacing: "0.02em",
    },
    chip: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: "clamp(11px, 1.2vw, 13px)",
      letterSpacing: "0.1em",
      background: "rgba(62, 163, 154, 0.14)",
      borderColor: "rgba(62, 163, 154, 0.6)",
      borderRadius: "2px",
    },
    rule: true,
    ruleColor: "#3EA39A",
  },
  lifestyle: {
    name: "lifestyle",
    fontFamily: "'Fraunces', Georgia, serif",
    accent: "#E9A96B",
    textColor: "#FFF9F0",
    scrimOpacity: 0.46,
    headline: {
      fontSize: "clamp(28px, 4.2vw, 50px)",
      fontWeight: 500,
      letterSpacing: "-0.005em",
      textTransform: "none",
      italic: false,
    },
    caption: {
      fontSize: "clamp(13px, 1.6vw, 16px)",
      fontWeight: 400,
      letterSpacing: "0.04em",
      textTransform: "none",
    },
    price: {
      fontSize: "clamp(24px, 3.2vw, 42px)",
      fontWeight: 500,
      letterSpacing: "0.01em",
    },
    chip: {
      fontFamily: "'Inter', system-ui, sans-serif",
      fontSize: "clamp(11px, 1.2vw, 13px)",
      letterSpacing: "0.1em",
      background: "rgba(233, 169, 107, 0.18)",
      borderColor: "rgba(233, 169, 107, 0.6)",
      borderRadius: "100px",
    },
    rule: true,
    ruleColor: "#E9A96B",
  },
}

export const POSITION_CSS: Record<OverlayPosition, {
  justifyContent: string
  alignItems: string
}> = {
  "top-left": { justifyContent: "flex-start", alignItems: "flex-start" },
  "top-center": { justifyContent: "center", alignItems: "flex-start" },
  "top-right": { justifyContent: "flex-end", alignItems: "flex-start" },
  "center-left": { justifyContent: "flex-start", alignItems: "center" },
  "center-right": { justifyContent: "flex-end", alignItems: "center" },
  "bottom-left": { justifyContent: "flex-start", alignItems: "flex-end" },
  "bottom-center": { justifyContent: "center", alignItems: "flex-end" },
  "bottom-right": { justifyContent: "flex-end", alignItems: "flex-end" },
}

function styleFor(
  overlayStyle: OverlayStyle,
  theme: PresetTheme,
): CSSProperties {
  switch (overlayStyle) {
    case "headline":
      return {
        fontFamily: theme.fontFamily,
        color: theme.textColor,
        fontSize: theme.headline.fontSize,
        fontWeight: theme.headline.fontWeight,
        letterSpacing: theme.headline.letterSpacing,
        textTransform: theme.headline.textTransform,
        fontStyle: theme.headline.italic ? "italic" : "normal",
        lineHeight: 1.08,
        textShadow: `0 1px 24px rgba(0,0,0,0.35)`,
        margin: 0,
      }
    case "price":
      return {
        fontFamily: theme.fontFamily,
        color: theme.textColor,
        fontSize: theme.price.fontSize,
        fontWeight: theme.price.fontWeight,
        letterSpacing: theme.price.letterSpacing,
        lineHeight: 1.1,
        textShadow: `0 1px 24px rgba(0,0,0,0.4)`,
        margin: 0,
      }
    case "caption":
      return {
        fontFamily: theme.fontFamily,
        color: theme.textColor,
        fontSize: theme.caption.fontSize,
        fontWeight: theme.caption.fontWeight,
        letterSpacing: theme.caption.letterSpacing,
        textTransform: theme.caption.textTransform,
        lineHeight: 1.5,
        opacity: 0.92,
        textShadow: `0 1px 12px rgba(0,0,0,0.45)`,
        margin: 0,
      }
    case "chip":
      return {
        fontFamily: theme.chip.fontFamily,
        color: theme.textColor,
        fontSize: theme.chip.fontSize,
        letterSpacing: theme.chip.letterSpacing,
        textTransform: "uppercase",
        background: theme.chip.background,
        border: `1px solid ${theme.chip.borderColor}`,
        borderRadius: theme.chip.borderRadius,
        padding: "8px 16px",
        fontWeight: 500,
        whiteSpace: "nowrap",
      }
  }
}

export function overlayStyle(
  overlayStyle: OverlayStyle,
  preset: OverlayStylePreset,
): CSSProperties {
  return styleFor(overlayStyle, PRESETS[preset])
}

export function presetTheme(preset: OverlayStylePreset): PresetTheme {
  return PRESETS[preset]
}
