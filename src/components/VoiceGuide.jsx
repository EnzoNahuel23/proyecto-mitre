import { useEffect, useState } from 'react'
import { isSpeechSupported, speak, stopSpeech } from '../utils/speech'

function RobotMascot() {
  return (
    <svg
      className="voice-guide__mascot"
      viewBox="0 0 100 100"
      role="img"
      aria-label="Robot guía"
    >
      <rect x="30" y="6" width="40" height="10" rx="5" fill="#fff" />
      <circle cx="50" cy="6" r="6" fill="#ffd23f" />
      <rect x="14" y="18" width="72" height="60" rx="20" fill="#fff" />
      <rect x="22" y="26" width="56" height="40" rx="14" fill="#1b2541" />
      <circle cx="39" cy="45" r="7" fill="#ffd23f" />
      <circle cx="61" cy="45" r="7" fill="#ffd23f" />
      <circle cx="41" cy="43" r="2.5" fill="#fff" />
      <circle cx="63" cy="43" r="2.5" fill="#fff" />
      <rect x="42" y="57" width="16" height="4" rx="2" fill="#ff5c8a" />
      <rect x="24" y="80" width="52" height="10" rx="5" fill="#fff" />
      <circle cx="8" cy="48" r="6" fill="#ff5c8a" />
      <circle cx="92" cy="48" r="6" fill="#2ecc71" />
    </svg>
  )
}

export default function VoiceGuide({
  text,
  label = 'Escuchame',
  large = false,
  compact = false,
}) {
  const [talking, setTalking] = useState(false)
  const supported = isSpeechSupported()

  useEffect(() => {
    return () => stopSpeech()
  }, [])

  const handleSpeak = () => {
    if (!supported || !text) return
    setTalking(true)
    speak(text, () => setTalking(false))
  }

  return (
    <div
      className={`voice-guide${large ? ' voice-guide--large' : ''}${compact ? ' voice-guide--compact' : ''}`}
    >
      <button
        type="button"
        className={`voice-guide__button${talking ? ' is-speaking' : ''}`}
        onClick={handleSpeak}
        disabled={!supported}
        aria-label={`Leer en voz alta: ${text}`}
        title={supported ? 'Leer en voz alta' : 'Tu navegador no tiene voz'}
      >
        <RobotMascot />
        <span className="voice-guide__badge" aria-hidden="true">
          🔊
        </span>
      </button>
      <span className="voice-guide__caption">{label}</span>
    </div>
  )
}
