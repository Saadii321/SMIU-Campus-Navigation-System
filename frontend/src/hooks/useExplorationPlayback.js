import { useEffect, useRef, useState } from 'react'

const MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const STEP_INTERVAL_MS = 700

export default function useExplorationPlayback(order) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.(MOTION_QUERY).matches ?? false)
  const timer = useRef(null)
  const total = order.length
  const last = Math.max(0, total - 1)
  const index = Math.min(step, last)

  useEffect(() => {
    const preference = window.matchMedia?.(MOTION_QUERY)
    if (!preference) return

    function updatePreference(event) {
      setReducedMotion(event.matches)
      if (event.matches) {
        window.clearTimeout(timer.current)
        setPlaying(false)
      }
    }

    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (!playing || reducedMotion || index >= last) return
    const nextTimer = window.setTimeout(() => {
      setStep(index + 1)
      if (index + 1 === last) setPlaying(false)
    }, STEP_INTERVAL_MS)
    timer.current = nextTimer
    return () => window.clearTimeout(nextTimer)
  }, [index, last, playing, reducedMotion])

  function pause() {
    window.clearTimeout(timer.current)
    setPlaying(false)
  }

  function moveTo(next) {
    pause()
    setStep(Math.min(last, Math.max(0, next)))
  }

  function togglePlay() {
    if (playing) pause()
    else if (!reducedMotion && index < last) setPlaying(true)
  }

  const current = order[index] ?? null
  const earlier = new Set(order.slice(0, index))
  earlier.delete(current)

  return {
    total,
    index,
    current,
    earlier,
    playing,
    reducedMotion,
    moveTo,
    togglePlay,
    reset: () => moveTo(0),
  }
}
