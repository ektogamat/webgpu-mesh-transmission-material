import React, { useRef, useEffect, useState } from 'react'
import { hexToHsl, hslToHex } from '../utils/colorUtils'
import { Slider } from './Slider'

/**
 * Color picker with swatch - opens hue/sat/lum sliders in popover.
 * Uses hslRef to avoid stale closure when hue changes (preserves sat/lum).
 */
export function ColorPicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [hsl, setHsl] = useState(() => hexToHsl(value || '#ffffff'))
  const wrapRef = useRef(null)
  const hslRef = useRef(hsl)
  hslRef.current = hsl

  useEffect(() => {
    if (value && !open) {
      setHsl(hexToHsl(value))
    }
  }, [value, open])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const notifyChange = (next) => {
    setHsl(next)
    onChange(hslToHex(next.hue, next.saturation, next.luminosity))
  }

  const applyHue = (hue) => {
    const current = hslRef.current
    const next = { ...current, hue }
    if (current.saturation < 10) next.saturation = 50
    notifyChange(next)
  }

  const handleSatChange = (saturation) => {
    notifyChange({ ...hslRef.current, saturation })
  }

  const handleLumChange = (luminosity) => {
    notifyChange({ ...hslRef.current, luminosity })
  }

  return (
    <div className="glass-panel__row" ref={wrapRef}>
      {label && <span className="glass-panel__label">{label}</span>}
      <div className="glass-panel__color-wrap">
        <button
          type="button"
          className="glass-panel__color-swatch"
          style={{ background: value }}
          onClick={() => setOpen(!open)}
          aria-label={label || 'Choose color'}
          aria-expanded={open}
        />
        {open && (
          <div className="glass-panel__color-popover">
            <div
              className="glass-panel__color-preview"
              style={{
                background: hslToHex(hsl.hue, hsl.saturation, hsl.luminosity),
              }}
            />
            <div className="glass-panel__color-sliders">
              <Slider
                label="Hue"
                value={hsl.hue}
                onChange={applyHue}
                min={0}
                max={360}
                step={1}
              />
              <Slider
                label="Saturation"
                value={hsl.saturation}
                onChange={handleSatChange}
                min={0}
                max={100}
                step={1}
              />
              <Slider
                label="Luminosity"
                value={hsl.luminosity}
                onChange={handleLumChange}
                min={0}
                max={100}
                step={1}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
