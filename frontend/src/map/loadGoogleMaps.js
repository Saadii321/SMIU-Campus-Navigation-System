let loading
let authHandlerInstalled = false
const authListeners = new Set()

export function onGoogleMapsAuthFailure(listener) {
  authListeners.add(listener)
  return () => authListeners.delete(listener)
}

export default function loadGoogleMaps(apiKey) {
  if (loading) return loading

  loading = new Promise((resolve, reject) => {
    if (!authHandlerInstalled) {
      authHandlerInstalled = true
      const previousAuthFailure = window.gm_authFailure
      window.gm_authFailure = () => {
        authListeners.forEach((listener) => listener())
        previousAuthFailure?.()
      }
    }

    async function importLibraries() {
      const [maps, marker, { LatLngBounds }] = await Promise.all([
        window.google.maps.importLibrary('maps'),
        window.google.maps.importLibrary('marker'),
        window.google.maps.importLibrary('core'),
      ])
      return { Map: maps.Map, Polyline: maps.Polyline, AdvancedMarkerElement: marker.AdvancedMarkerElement, LatLngBounds }
    }

    if (window.google?.maps?.importLibrary) {
      importLibraries().then(resolve, reject)
      return
    }

    const script = document.createElement('script')
    const url = new URL('https://maps.googleapis.com/maps/api/js')
    url.search = new URLSearchParams({
      key: apiKey, loading: 'async', callback: 'smiuGoogleMapsReady', v: 'quarterly',
    })
    script.src = url.href
    script.async = true

    function cleanup() {
      clearTimeout(timeout)
      delete window.smiuGoogleMapsReady
      script.onerror = null
    }

    function fail() {
      cleanup()
      script.remove()
      reject(new Error('Google Maps could not load.'))
    }

    const timeout = setTimeout(fail, 12000)
    window.smiuGoogleMapsReady = () => {
      cleanup()
      importLibraries().then(resolve, reject)
    }
    script.onerror = fail
    document.head.append(script)
  }).catch((error) => {
    loading = undefined
    throw error
  })

  return loading
}
