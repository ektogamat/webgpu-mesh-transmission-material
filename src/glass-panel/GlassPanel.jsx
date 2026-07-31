import React, { useCallback, useEffect, useState } from 'react'
import { useGlassSettings } from './useGlassSettings'
import { GLASS_CONTROLS } from './schema'
import { Slider, Toggle, ColorPicker, Folder } from './components'
import { RefractionChart } from './RefractionChart'
import { inspectorSettings } from '../dev/inspectorSettings'
import './glass-panel.css'

function GlassSlider({ settingKey, values, update }) {
  const config = GLASS_CONTROLS[settingKey]
  return (
    <Slider
      label={config.label ?? settingKey}
      value={values[settingKey]}
      onChange={(v) => update(settingKey, v)}
      min={config.min}
      max={config.max}
      step={config.step ?? 0.01}
    />
  )
}

function GlassColor({ settingKey, values, update }) {
  const config = GLASS_CONTROLS[settingKey]
  return (
    <ColorPicker
      label={config.label ?? settingKey}
      value={values[settingKey]}
      onChange={(v) => update(settingKey, v)}
    />
  )
}

function GlassToggle({ settingKey, values, update, disabled = false }) {
  const config = GLASS_CONTROLS[settingKey]
  return (
    <Toggle
      label={config.label ?? settingKey}
      value={values[settingKey]}
      onChange={(v) => update(settingKey, v)}
      disabled={disabled}
    />
  )
}

export function GlassPanel() {
  const [values, update] = useGlassSettings()
  const [hidden, setHidden] = useState(true)
  const [theme, setTheme] = useState('dark')
  const [inspectorVisible, setInspectorVisible] = useState(false)
  const [inspectorLoading, setInspectorLoading] = useState(false)

  useEffect(() => {
    const syncInspector = () => {
      setInspectorVisible((prev) =>
        prev === inspectorSettings.visible ? prev : inspectorSettings.visible,
      )
      setInspectorLoading((prev) =>
        prev === inspectorSettings.loading ? prev : inspectorSettings.loading,
      )
    }

    const id = window.setInterval(syncInspector, 200)
    return () => window.clearInterval(id)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const toggleInspector = useCallback(async () => {
    setInspectorLoading(true)

    try {
      await inspectorSettings.toggle()
      setInspectorVisible(inspectorSettings.visible)
    } finally {
      setInspectorLoading(inspectorSettings.loading)
    }
  }, [])

  if (hidden) {
    return (
      <div className="glass-panel__launch-wrap">
        <button
          type="button"
          className="glass-panel__launch"
          onClick={() => setHidden(false)}
          aria-label="Open WebGPU Glass Config panel"
        >
          GLASS CONFIG
        </button>
      </div>
    )
  }

  return (
    <div className={`glass-panel ${theme === 'light' ? 'glass-panel--light' : ''}`}>
      <div className="glass-panel__header">
        <span className="glass-panel__title">WEBGPU GLASS CONFIG</span>
        <div className="glass-panel__header-actions">
          <button
            type="button"
            className="glass-panel__theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button
            type="button"
            className="glass-panel__hide-btn"
            onClick={() => setHidden(true)}
            aria-label="Minimize panel"
          >
            −
          </button>
        </div>
      </div>
      <div className="glass-panel__content">
        <RefractionChart
          ior={values.ior}
          dispersion={values.dispersion}
          thickness={values.thickness}
        />

        <Folder label="Optics" defaultOpen={false}>
          <GlassColor settingKey="color" values={values} update={update} />
          <GlassSlider settingKey="ior" values={values} update={update} />
          <GlassSlider settingKey="thickness" values={values} update={update} />
          <GlassSlider settingKey="dispersion" values={values} update={update} />
          <GlassToggle settingKey="spectralDispersion" values={values} update={update} />
          <GlassSlider settingKey="transmission" values={values} update={update} />
          <GlassSlider settingKey="specularIntensity" values={values} update={update} />
          <GlassSlider settingKey="envMapIntensity" values={values} update={update} />
          <GlassSlider settingKey="anisotropicBlur" values={values} update={update} />
          <GlassSlider settingKey="attenuationDistance" values={values} update={update} />
          <GlassColor settingKey="attenuationColor" values={values} update={update} />
        </Folder>

        <Folder label="Surface" defaultOpen={false}>
          <GlassSlider settingKey="roughness" values={values} update={update} />
          <GlassSlider settingKey="metalness" values={values} update={update} />
          <GlassSlider settingKey="clearcoat" values={values} update={update} />
          <GlassSlider settingKey="clearcoatRoughness" values={values} update={update} />
        </Folder>

        <Folder label="Distortion" defaultOpen={false}>
          <GlassSlider settingKey="distortion" values={values} update={update} />
          <GlassSlider settingKey="distortionScale" values={values} update={update} />
          <GlassSlider settingKey="temporalDistortion" values={values} update={update} />
        </Folder>

        <Folder label="Performance" defaultOpen={false}>
          <GlassSlider settingKey="samples" values={values} update={update} />
          <GlassToggle settingKey="backside" values={values} update={update} />
          <GlassSlider settingKey="backsideThickness" values={values} update={update} />
          <GlassSlider settingKey="backdropResolutionScale" values={values} update={update} />
          <GlassSlider settingKey="backsideResolutionScale" values={values} update={update} />
          <GlassToggle settingKey="forceSinglePass" values={values} update={update} />
        </Folder>

        <Folder label="Debug" defaultOpen={false}>
          <Toggle
            label={
              inspectorLoading
                ? 'Loading Inspector...'
                : inspectorVisible
                  ? 'Hide Inspector (Bubbles)'
                  : 'Show Inspector (Bubbles)'
            }
            value={inspectorVisible}
            onChange={() => {
              void toggleInspector()
            }}
            disabled={inspectorLoading}
          />
        </Folder>
      </div>
    </div>
  )
}
