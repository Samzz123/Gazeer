import { useEffect, useRef } from 'react'
import { useGazeEngine } from './GazeProvider'

export function useDwellTarget<T extends HTMLElement>(id: string, onSelect: () => void) {
  const ref = useRef<T>(null)
  const engine = useGazeEngine()

  useEffect(() => {
    if (!ref.current || !engine) return
    const element = ref.current
    engine.registerTarget(element, id)
    const onProgress = (payload: unknown) => {
      const data = payload as { id: string; progress: number }
      if (data.id !== id) return
      element.style.setProperty('--dwell-progress', String(data.progress))
    }
    const onFire = (payload: unknown) => {
      if ((payload as { id: string }).id === id) onSelect()
    }
    engine.on('dwell-progress', onProgress)
    engine.on('dwell-fire', onFire)
    return () => {
      engine.off('dwell-progress', onProgress)
      engine.off('dwell-fire', onFire)
      engine.unregisterTarget(id)
    }
  }, [engine, id, onSelect])

  return ref
}
