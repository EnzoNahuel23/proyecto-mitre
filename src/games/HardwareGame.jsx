import { useEffect, useRef, useState } from 'react'
import GameShell from '../components/GameShell'
import { speak, stopSpeech } from '../utils/speech'
import { getEje } from '../data/ejesContenidos'

const PARTS = [
  {
    id: 'monitor',
    label: 'Monitor',
    emoji: '🖥️',
    color: 'blue',
    voice: '¡El monitor muestra las imágenes!',
  },
  {
    id: 'keyboard',
    label: 'Teclado',
    emoji: '⌨️',
    color: 'yellow',
    voice: '¡El teclado sirve para escribir!',
  },
  {
    id: 'mouse',
    label: 'Mouse',
    emoji: '🖱️',
    color: 'pink',
    voice: '¡El mouse sirve para señalar!',
  },
  {
    id: 'gabinete',
    label: 'Gabinete',
    emoji: '🧰',
    color: 'green',
    voice: '¡El gabinete guarda la computadora adentro!',
  },
]

export default function HardwareGame({ onComplete, onBack }) {
  const eje = getEje('hardware')
  const [found, setFound] = useState([])
  const avisoCompletado = useRef(false)

  const seleccionarParte = (parte) => {
    speak(parte.voice)
    setFound((anteriores) =>
      anteriores.includes(parte.id) ? anteriores : [...anteriores, parte.id],
    )
  }

  useEffect(() => {
    if (found.length === PARTS.length && !avisoCompletado.current) {
      avisoCompletado.current = true
      onComplete()
    }
  }, [found, onComplete])

  useEffect(() => () => stopSpeech(), [])

  return (
    <GameShell
      title={eje.gameTitle}
      subtitle={eje.tagline}
      instructions={eje.gameIntro}
      voiceScript={eje.voiceScript}
      onBack={onBack}
    >
      <div className="desk-scene">
        <div className="desk-surface" />
        {PARTS.map((parte) => (
          <div
            key={parte.id}
            className={`desk-part desk-part--${parte.id} ${found.includes(parte.id) ? 'is-lit' : ''}`}
          >
            {parte.emoji}
          </div>
        ))}
      </div>

      <div className="option-grid">
        {PARTS.map((parte) => (
          <button
            key={parte.id}
            type="button"
            className={`option-btn option-btn--${parte.color} ${found.includes(parte.id) ? 'is-done' : ''}`}
            onClick={() => seleccionarParte(parte)}
          >
            <span className="option-btn__emoji">{parte.emoji}</span>
            {parte.label}
          </button>
        ))}
      </div>

      <div className="status-bar">
        <div className="progress-dots">
          {PARTS.map((parte, i) => (
            <span
              key={parte.id}
              className={`progress-dots__dot ${found.includes(PARTS[i].id) ? 'is-on' : ''}`}
            />
          ))}
        </div>
      </div>

      {found.length === PARTS.length && (
        <div className="success-card">
          <div className="success-card__emoji">🏆</div>
          <h2 className="success-card__title">¡Ya conocés las 4 partes!</h2>
          <p className="success-card__text">
            ¡Muy bien! Ya sabés para qué sirve cada parte de la computadora.
          </p>
          <button type="button" className="btn btn--success" onClick={onBack}>
            Volver al mapa
          </button>
        </div>
      )}
    </GameShell>
  )
}
