import React, { useMemo } from 'react'

/**
 * Snell's law refraction curve: θ₂ = arcsin(sin(θ₁) / IOR)
 * Air → Glass (n1=1, n2=IOR)
 * Critical angle (TIR): θc = arcsin(1/IOR)
 * Dispersion: chromatic spread shown as spread between red (lower n) and blue (higher n) curves
 */
function toRad(deg) {
  return (deg * Math.PI) / 180
}

function toDeg(rad) {
  return (rad * 180) / Math.PI
}

function computeCurvePoints(ior, padding, plotW, plotH, steps = 60) {
  const pts = []
  const maxIncident = 90
  for (let i = 0; i <= steps; i++) {
    const theta1Deg = (i / steps) * maxIncident
    const theta1 = toRad(theta1Deg)
    const sin2 = Math.sin(theta1) / ior
    if (sin2 > 1) break
    const theta2 = Math.asin(sin2)
    const theta2Deg = toDeg(theta2)
    const x = padding.left + (theta1Deg / maxIncident) * plotW
    const y = padding.top + plotH - (theta2Deg / 90) * plotH
    pts.push({ x, y })
  }
  return pts
}

export function RefractionChart({
  ior = 1.5,
  dispersion = 6.5,
  thickness = 3.5,
  maxThickness = 10,
  width = 260,
  height = 140,
}) {
  const padding = { left: 32, right: 12, top: 12, bottom: 28 }
  const plotW = width - padding.left - padding.right
  const plotH = height - padding.top - padding.bottom

  const thicknessNorm = Math.max(0, Math.min(1, thickness / maxThickness))
  const pathLineX = padding.left + plotW + 4
  const pathLineY1 = padding.top + plotH
  const pathLineY2 = padding.top + plotH - thicknessNorm * plotH

  const aberrationStrength = dispersion / 200

  const criticalAngleDeg = useMemo(() => {
    const sinC = 1 / ior
    if (sinC >= 1) return 90
    return toDeg(Math.asin(sinC))
  }, [ior])

  const visualStrength =
    aberrationStrength > 0.001 ? Math.max(aberrationStrength, 0.002) * 5 : 0
  const rawDelta = visualStrength * 8
  const delta =
    rawDelta > 0.001
      ? Math.max(rawDelta, 0.1) * (0.9 + ior * 0.05)
      : 0
  const nRed = Math.max(1.01, ior - delta)
  const nBlue = Math.min(3.5, ior + delta)

  const { path, fillPath, pathRed, pathBlue, bandPath } = useMemo(() => {
    const ptsGreen = computeCurvePoints(ior, padding, plotW, plotH)
    const ptsRed = computeCurvePoints(nRed, padding, plotW, plotH)
    const ptsBlue = computeCurvePoints(nBlue, padding, plotW, plotH)

    const toPath = (pts) =>
      pts.length > 0
        ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
        : ''

    const pathD = toPath(ptsGreen)
    const pathRedD = toPath(ptsRed)
    const pathBlueD = toPath(ptsBlue)

    const firstG = ptsGreen[0]
    const lastG = ptsGreen[ptsGreen.length - 1]
    const fillD =
      pathD &&
      `${pathD} L ${lastG.x} ${padding.top + plotH} L ${firstG.x} ${padding.top + plotH} Z`

    let bandD = ''
    if (ptsRed.length > 0 && ptsBlue.length > 0 && delta > 0.001) {
      const firstR = ptsRed[0]
      const lastR = ptsRed[ptsRed.length - 1]
      const firstB = ptsBlue[0]
      const lastB = ptsBlue[ptsBlue.length - 1]
      const blueReversed = ptsBlue
        .slice()
        .reverse()
        .map((p) => `L ${p.x} ${p.y}`)
        .join(' ')
      bandD = `${pathRedD} L ${lastR.x} ${lastB.y} ${blueReversed} L ${firstB.x} ${firstR.y} Z`
    }

    return {
      path: pathD,
      fillPath: fillD,
      pathRed: pathRedD,
      pathBlue: pathBlueD,
      bandPath: bandD,
    }
  }, [ior, nRed, nBlue, padding, plotW, plotH, delta])

  return (
    <div className="glass-panel__chart-card">
      <div className="glass-panel__chart-title">Refraction & Dispersion</div>
      <svg width={width} height={height} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="glass-refraction-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00ffd0" />
            <stop offset="100%" stopColor="#ff9f43" />
          </linearGradient>
          <linearGradient id="glass-refraction-fill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#00ffd0" stopOpacity="0" />
            <stop offset="100%" stopColor="#00ffd0" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="glass-thickness-line" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#00ffd0" />
          </linearGradient>
          <linearGradient id="glass-dispersion-band" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#00ffd0" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={`h-${t}`}
            x1={padding.left}
            y1={padding.top + (1 - t) * plotH}
            x2={width - padding.right}
            y2={padding.top + (1 - t) * plotH}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
        ))}
        {[0.33, 0.66].map((t) => (
          <line
            key={`v-${t}`}
            x1={padding.left + t * plotW}
            y1={padding.top}
            x2={padding.left + t * plotW}
            y2={padding.top + plotH}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
        ))}
        <text x={16} y={padding.top + 8} fill="rgba(255,255,255,0.4)" fontSize="9">
          90°
        </text>
        <text x={16} y={padding.top + plotH - 2} fill="rgba(255,255,255,0.4)" fontSize="9">
          0°
        </text>
        <text x={width - 24} y={padding.top + plotH + 2} fill="rgba(255,255,255,0.4)" fontSize="9">
          θ₁
        </text>
        {thickness > 0 && (
          <>
            <line
              x1={pathLineX}
              y1={pathLineY1}
              x2={pathLineX}
              y2={pathLineY2}
              stroke="url(#glass-thickness-line)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx={pathLineX}
              cy={pathLineY2}
              r="2.5"
              fill="#00ffd0"
            />
            <text
              x={pathLineX + 6}
              y={pathLineY2 + 3}
              fill="rgba(255,255,255,0.55)"
              fontSize="9"
            >
              t
            </text>
          </>
        )}
        {bandPath && delta > 0.001 && (
          <path d={bandPath} fill="url(#glass-dispersion-band)" />
        )}
        <path d={fillPath} fill="url(#glass-refraction-fill)" />
        {pathRed && delta > 0.002 && (
          <path
            d={pathRed}
            fill="none"
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeOpacity="0.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {pathBlue && delta > 0.002 && (
          <path
            d={pathBlue}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="1.5"
            strokeOpacity="0.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        <path
          d={path}
          fill="none"
          stroke="url(#glass-refraction-line)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="glass-panel__chart-legend">
        <span>IOR: {ior.toFixed(2)}</span>
        <span>θc: {criticalAngleDeg.toFixed(1)}°</span>
        <span>Disp: {dispersion.toFixed(2)}</span>
        <span>Thick: {thickness.toFixed(1)}</span>
      </div>
    </div>
  )
}
