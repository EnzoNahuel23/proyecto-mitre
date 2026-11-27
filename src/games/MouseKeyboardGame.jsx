import { useCallback, useEffect, useRef, useState } from 'react'
import GameShell from '../components/GameShell'
import { getEje } from '../data/ejesContenidos'
import { speak, stopSpeech } from '../utils/speech'

const META = 5
const COLORES_ESTRELLA = ['#ffd23f', '#ff5c8a', '#2ecc71', '#9b5cf6', '#2f80ff', '#ff914d']

const TECLAS = [
  { etiqueta: 'A', frecuencia: 261.63, color: '#ff5c8a', tipo: 'vowel' },
  { etiqueta: 'E', frecuencia: 293.66, color: '#ff914d', tipo: 'vowel' },
  { etiqueta: 'I', frecuencia: 329.63, color: '#ffd23f', tipo: 'vowel' },
  { etiqueta: 'O', frecuencia: 392, color: '#2ecc71', tipo: 'vowel' },
  { etiqueta: 'U', frecuencia: 440, color: '#2f80ff', tipo: 'vowel' },
  { etiqueta: '1', frecuencia: 523.25, color: '#9b5cf6', tipo: 'number' },
  { etiqueta: '2', frecuencia: 587.33, color: '#ff5c8a', tipo: 'number' },
  { etiqueta: '3', frecuencia: 659.25, color: '#ff914d', tipo: 'number' },
  { etiqueta: '4', frecuencia: 783.99, color: '#2ecc71', tipo: 'number' },
  { etiqueta: '5', frecuencia: 880, color: '#2f80ff', tipo: 'number' },
]

function generarEstrella(indice) {
  return {
    x: Math.round(Math.random() * 64) + 8,
    y: Math.round(Math.random() * 54) + 8,
    color: COLORES_ESTRELLA[indice % COLORES_ESTRELLA.length],
  }
}

function PuntosProgreso({ activos }) {
  return (
    <div className="progress-dots">
      {Array.from({ length: META }, (_, indice) => (
        <span
          key={indice}
          className={`progress-dots__dot ${indice < activos ? 'is-on' : ''}`}
        />
      ))}
    </div>
  )
}

export default function MouseKeyboardGame({ onComplete, onBack }) {
  const eje = getEje('mouse')

  const [modo, setModo] = useState('mouse')
  const [estrella, setEstrella] = useState(() => generarEstrella(0))
  const [capturando, setCapturando] = useState(false)
  const [estrellasCount, setEstrellasCount] = useState(0)
  const [notasCount, setNotasCount] = useState(0)
  const [ultimaNota, setUltimaNota] = useState({ etiqueta: '—', color: '#eaf1ff' })
  const [teclasActivas, setTeclasActivas] = useState({})

  const timerEstrellaRef = useRef(null)
  const capturandoRef = useRef(false)
  const timersTeclasRef = useRef(new Map())
  const audioRef = useRef(null)
  const completadoRef = useRef(false)

  const limpiarTimerEstrella = useCallback(() => {
    if (timerEstrellaRef.current !== null) {
      window.clearTimeout(timerEstrellaRef.current)
      timerEstrellaRef.current = null
    }
  }, [])

  const cambiarModo = (nuevoModo) => {
    if (nuevoModo === modo) return
    limpiarTimerEstrella()
    capturandoRef.current = false
    setCapturando(false)
    setModo(nuevoModo)
    stopSpeech()
  }

  const atraparEstrella = () => {
    if (capturandoRef.current || estrellasCount >= META) return

    const siguiente = estrellasCount + 1
    capturandoRef.current = true
    setCapturando(true)
    speak('¡Una estrella!')

    limpiarTimerEstrella()
    timerEstrellaRef.current = window.setTimeout(() => {
      timerEstrellaRef.current = null
      capturandoRef.current = false
      setCapturando(false)
      setEstrellasCount(siguiente)
      setEstrella(generarEstrella(siguiente))
    }, 220)
  }

  const obtenerAudio = () => {
    const ContextoAudio = window.AudioContext || window.webkitAudioContext
    if (!ContextoAudio) return null

    if (!audioRef.current) audioRef.current = new ContextoAudio()
    if (audioRef.current.state === 'suspended') audioRef.current.resume()
    return audioRef.current
  }

  const tocarNota = useCallback((tecla) => {
    const contexto = obtenerAudio()

    if (contexto) {
      const ahora = contexto.currentTime
      const oscilador = contexto.createOscillator()
      const ganancia = contexto.createGain()

      oscilador.type = 'triangle'
      oscilador.frequency.setValueAtTime(tecla.frecuencia, ahora)

      ganancia.gain.setValueAtTime(0, ahora)
      ganancia.gain.linearRampToValueAtTime(0.25, ahora + 0.01)
      ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + 0.36)

      oscilador.connect(ganancia)
      ganancia.connect(contexto.destination)
      oscilador.start(ahora)
      oscilador.stop(ahora + 0.4)
    }

    setUltimaNota({ etiqueta: tecla.etiqueta, color: tecla.color })
    setNotasCount((cantidad) => Math.min(cantidad + 1, META))

    const timers = timersTeclasRef.current
    if (timers.has(tecla.etiqueta)) window.clearTimeout(timers.get(tecla.etiqueta))
    setTeclasActivas((activas) => ({ ...activas, [tecla.etiqueta]: true }))
    timers.set(
      tecla.etiqueta,
      window.setTimeout(() => {
        setTeclasActivas((activas) => ({ ...activas, [tecla.etiqueta]: false }))
        timers.delete(tecla.etiqueta)
      }, 180),
    )
  }, [])

  useEffect(() => {
    const manejarKeydown = (event) => {
      if (event.repeat) return

      const destino = event.target
      if (
        destino &&
        (destino.tagName === 'INPUT' ||
          destino.tagName === 'TEXTAREA' ||
          destino.isContentEditable)
      ) {
        return
      }

      const tecla = TECLAS.find((item) => item.etiqueta === (event.key || '').toUpperCase())
      if (tecla) tocarNota(tecla)
    }

    window.addEventListener('keydown', manejarKeydown)
    return () => window.removeEventListener('keydown', manejarKeydown)
  }, [tocarNota])

  useEffect(
    () => () => {
      limpiarTimerEstrella()
      timersTeclasRef.current.forEach((id) => window.clearTimeout(id))
      timersTeclasRef.current.clear()
      stopSpeech()

      const contexto = audioRef.current
      if (contexto && contexto.state !== 'closed') contexto.close().catch(() => {})
      audioRef.current = null
    },
    [limpiarTimerEstrella],
  )

  useEffect(() => {
    if (estrellasCount >= META && notasCount >= META && !completadoRef.current) {
      completadoRef.current = true
      onComplete()
    }
  }, [estrellasCount, notasCount, onComplete])

  const juegoCompleto = estrellasCount >= META && notasCount >= META

  return (
    <GameShell
      title={eje.gameTitle}
      subtitle={eje.tagline}
      instructions={eje.gameIntro}
      voiceScript={eje.voiceScript}
      onBack={onBack}
    >
      <div className="mode-tabs">
        <button
          type="button"
          className={`btn btn--small ${modo === 'mouse' ? 'is-active' : ''}`}
          onClick={() => cambiarModo('mouse')}
        >
          🖱️ Atrapar estrellas
        </button>
        <button
          type="button"
          className={`btn btn--small ${modo === 'keys' ? 'is-active' : ''}`}
          onClick={() => cambiarModo('keys')}
        >
          🎹 Teclas mágicas
        </button>
      </div>

      {modo === 'mouse' ? (
        <>
          <div className="bubble-stage">
            {estrellasCount < META && (
              <button
                type="button"
                className={`bubble ${capturando ? 'is-caught' : ''}`}
                style={{
                  left: `${estrella.x}%`,
                  top: `${estrella.y}%`,
                  backgroundColor: estrella.color,
                }}
                onClick={atraparEstrella}
                aria-label="Atrapar estrella"
              >
                ⭐
              </button>
            )}
          </div>

          <div className="status-bar">
            <PuntosProgreso activos={estrellasCount} />
            <span className="status-pill">⭐ {estrellasCount}/5 estrellas</span>
          </div>
        </>
      ) : (
        <>
          <div className="note-display" style={{ backgroundColor: ultimaNota.color }}>
            🎵 {ultimaNota.etiqueta}
          </div>

          <div className="key-grid">
            {TECLAS.map((tecla) => (
              <button
                key={tecla.etiqueta}
                type="button"
                className={`key-btn key-btn--${tecla.tipo} ${
                  teclasActivas[tecla.etiqueta] ? 'is-active' : ''
                }`}
                onClick={() => tocarNota(tecla)}
                aria-label={`Tecla ${tecla.etiqueta}`}
              >
                {tecla.etiqueta}
              </button>
            ))}
          </div>

          <div className="status-bar">
            <PuntosProgreso activos={notasCount} />
            <span className="status-pill">🎵 {notasCount}/5 notas</span>
          </div>
        </>
      )}

      {juegoCompleto && (
        <div className="success-card">
          <div className="success-card__emoji">🎉</div>
          <h2 className="success-card__title">¡Sos un campeón!</h2>
          <p className="success-card__text">
            Atrapaste las 5 estrellas y tocaste las 5 notas. ¡Excelente trabajo!
          </p>
          <button type="button" className="btn btn--success" onClick={onBack}>
            Volver al mapa
          </button>
        </div>
      )}
    </GameShell>
  )
}
