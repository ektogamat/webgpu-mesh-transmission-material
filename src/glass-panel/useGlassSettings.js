import { useCallback, useSyncExternalStore } from 'react'
import {
  glassSettings,
  getGlassSettingsVersion,
  setGlassSetting,
  subscribeGlassSettings,
} from '../glass/glassSettings'

export function useGlassSettings() {
  useSyncExternalStore(subscribeGlassSettings, getGlassSettingsVersion)

  const update = useCallback((key, value) => {
    setGlassSetting(key, value)
  }, [])

  return [glassSettings, update]
}
