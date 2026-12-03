export function speak(text, slow = false) {
  if (!('speechSynthesis' in window) || !text) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  u.rate = slow ? 0.75 : 0.95
  window.speechSynthesis.speak(u)
}
