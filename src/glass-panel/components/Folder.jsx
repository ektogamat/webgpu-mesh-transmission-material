import React, { useState } from 'react'

/**
 * Collapsible folder section
 */
export function Folder({ label, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div
      className={`glass-panel__folder ${!open ? 'glass-panel__folder--collapsed' : ''}`}
    >
      <div
        className="glass-panel__folder-header"
        onClick={() => setOpen(!open)}
      >
        <span>{label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      <div className="glass-panel__folder-content">{children}</div>
    </div>
  )
}
