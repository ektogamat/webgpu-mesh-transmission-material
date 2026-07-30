import React from 'react'

/**
 * Toggle switch with gradient when active
 */
export function Toggle({ label, value, onChange, disabled = false }) {
  return (
    <div className="glass-panel__row">
      {label && <span className="glass-panel__label">{label}</span>}
      <button
        type="button"
        className={`glass-panel__toggle ${value ? 'glass-panel__toggle--active' : ''}`}
        onClick={() => onChange(!value)}
        aria-pressed={value}
        aria-label={label || 'Toggle'}
        disabled={disabled}
      />
    </div>
  )
}
