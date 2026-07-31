// Aperture iris — 8-blade signature motif
// progress 0–1 controls how "open" the iris is
interface IrisProps {
  size?: number
  progress?: number
  spinning?: boolean
  color?: string
  className?: string
}

export default function Iris({ size = 48, progress = 1, spinning = false, color = '#C9793A', className = '' }: IrisProps) {
  const cx = size / 2
  const r = size * 0.38
  const innerR = r * (0.15 + progress * 0.55)

  const blades = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * 360) / 8
    return angle
  })

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      style={spinning ? { animation: 'iris-spin 2s linear infinite' } : undefined}
    >
      <defs>
        <radialGradient id={`ig-${size}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0.03" />
        </radialGradient>
      </defs>

      {/* Outer ring */}
      <circle cx={cx} cy={cx} r={r + 2} fill="none" stroke={color} strokeWidth="0.5" strokeOpacity="0.3" />

      {/* Iris blades */}
      {blades.map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const bladeAngle = (45 * (1 - progress))
        const ax = cx + r * Math.cos(rad)
        const ay = cx + r * Math.sin(rad)
        const bRad = ((angle + 35 - bladeAngle) * Math.PI) / 180
        const bx = cx + r * Math.cos(bRad)
        const by = cx + r * Math.sin(bRad)
        const mx = cx + innerR * Math.cos((rad + bRad) / 2)
        const my = cx + innerR * Math.sin((rad + bRad) / 2)

        return (
          <path
            key={i}
            d={`M${cx},${cx} L${ax},${ay} Q${mx},${my} ${bx},${by} Z`}
            fill={color}
            fillOpacity={0.12 + progress * 0.1}
            stroke={color}
            strokeWidth="0.8"
            strokeOpacity={0.5 + progress * 0.3}
          />
        )
      })}

      {/* Center aperture */}
      <circle cx={cx} cy={cx} r={innerR * 0.7} fill={color} fillOpacity={0.05 + progress * 0.08} />
      <circle cx={cx} cy={cx} r={innerR * 0.7} fill="none" stroke={color} strokeWidth="1" strokeOpacity={0.6} />
    </svg>
  )
}
