let currentUtterance = null

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function isSpeaking() {
  return isSpeechSupported() && window.speechSynthesis.speaking
}

export function stopSpeech() {
  if (!isSpeechSupported()) return
  currentUtterance = null
  window.speechSynthesis.cancel()
}

/**
 * Reads a text aloud in Spanish using the Web Speech API.
 * Cancels whatever was being said before starting.
 */
export function speak(text, onEnd) {
  if (!isSpeechSupported() || !text) return false

  stopSpeech()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'es-AR'
  utterance.rate = 0.9
  utterance.pitch = 1.15
  utterance.volume = 1

  const voices = window.speechSynthesis.getVoices()
  const spanishVoice =
    voices.find((voice) => voice.lang.toLowerCase() === 'es-ar') ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith('es'))

  if (spanishVoice) utterance.voice = spanishVoice

  const finish = () => {
    if (currentUtterance === utterance) currentUtterance = null
    if (typeof onEnd === 'function') onEnd()
  }
  utterance.onend = finish
  utterance.onerror = finish

  currentUtterance = utterance
  window.speechSynthesis.speak(utterance)
  return true
}
