// Static pages also reach returning visitors whose old worker serves a cached SPA.
;(async () => {
  if (!('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  const registration = await sw.getRegistration('/')
  if (!registration && !document.getElementById('app')) return

  // Arvan can cache even no-cache responses. Only the small version probe is unique.
  const response = await fetch('/worker-version.json?t=' + Date.now(), { cache: 'no-store' })
  if (!response.ok) return
  const { version } = await response.json()
  if (!/^[a-f0-9]{20}$/.test(version)) return
  const url = '/sw.js?v=' + version
  if (registration?.active?.scriptURL === location.origin + url) return
  await sw.register(url, { scope: '/', updateViaCache: 'none' })
})().catch(error => console.warn('Offline update unavailable', error))
