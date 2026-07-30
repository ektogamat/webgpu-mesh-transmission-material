import React, { useRef, useCallback } from 'react'

/**
 * Slider control with gradient track and value display
 */
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
}) {
  const trackRef = useRef(null)

  const percent = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))

  const handlePointerDown = useCallback(
    (e) => {
      e.preventDefault()
      const track = trackRef.current
      if (!track) return

      const update = (e2) => {
        const rect = track.getBoundingClientRect()
        const x = Math.max(0, Math.min(1, (e2.clientX - rect.left) / rect.width))
        let v = min + x * (max - min)
        if (step > 0) v = Math.round(v / step) * step
        v = Math.max(min, Math.min(max, v))
        onChange(v)
      }

      update(e)
      const onMove = (e2) => update(e2)
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    [min, max, step, onChange],
  )

  const formatValue = (v) => {
    if (Number.isInteger(step) || step >= 1) return String(Math.round(v))
    const decimals = String(step).split('.')[1]?.length || 2
    return v.toFixed(decimals)
  }

  return (
    <div className="glass-panel__row">
      {label && <span className="glass-panel__label">{label}</span>}
      <div className="glass-panel__slider-wrap">
        <div
          ref={trackRef}
          className="glass-panel__slider-track"
          onPointerDown={handlePointerDown}
        >
          <div
            className="glass-panel__slider-fill"
            style={{ width: `${percent * 100}%` }}
          />
          <div
            className="glass-panel__slider-handle"
            style={{ left: `${percent * 100}%` }}
            onPointerDown={handlePointerDown}
          />
        </div>
        <span className="glass-panel__slider-value">{formatValue(value)}</span>
      </div>
    </div>
  )
}
