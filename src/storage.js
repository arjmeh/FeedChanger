export const installed = Boolean(globalThis.chrome?.runtime?.id)
export async function read() {
  return installed
    ? chrome.storage.local.get(['plan', 'metrics'])
    : JSON.parse(localStorage.getItem('studio') || '{}')
}
export async function save(plan) {
  if (installed) return chrome.storage.local.set({ plan })
  localStorage.setItem('studio', JSON.stringify({ plan }))
}
export function watch(callback) {
  if (installed) {
    const update = () => read().then(callback)
    chrome.storage.onChanged.addListener(update)
    return () => chrome.storage.onChanged.removeListener(update)
  }
  const update = () => read().then(callback)
  window.addEventListener('storage', update)
  return () => window.removeEventListener('storage', update)
}
