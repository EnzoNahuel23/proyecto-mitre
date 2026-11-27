import { useEffect, useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import GameShell from './GameShell'
import VoiceGuide from './VoiceGuide'
import { speak, stopSpeech } from '../utils/speech'
import { EJES, PASSPORT_STYLES, EXHIBITION } from '../data/ejesContenidos'

/**
 * Credencial final: el visitante escribe su nombre, elige su avatar
 * y ve el diploma con las medallas de los ejes completados.
 */
export default function VisitorPassport({ completed, savedPassport, onSave, onBack }) {
  const [name, setName] = useState(savedPassport?.name ?? '')
  const [style, setStyle] = useState(savedPassport?.style ?? 'bottts')
  const [showDiploma, setShowDiploma] = useState(Boolean(savedPassport))
  const [avatarErrorUrl, setAvatarErrorUrl] = useState(null)

  const nombre = name.trim()

  const avatarUrl = useMemo(
    () =>
      `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(
        nombre || 'Explorador'
      )}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`,
    [nombre, style]
  )

  const avatarFalló = avatarErrorUrl === avatarUrl

  useEffect(() => () => stopSpeech(), [])

  const crearCredencial = () => {
    if (!nombre) return

    onSave({ name: nombre, style })
    setShowDiploma(true)
    confetti({
      particleCount: 130,
      spread: 85,
      startVelocity: 38,
      origin: { y: 0.62 },
    })
    speak(`¡Feliz viaje, ${nombre}! Ya sos explorador digital.`)
  }

  const leerDiploma = () => {
    const medallas = EJES.map((eje) =>
      completed.includes(eje.id) ? eje.medal : `${eje.shortTitle} pendiente`
    ).join('. ')

    speak(`Diploma de explorador digital para ${nombre}. Medallas: ${medallas}.`)
  }

  return (
    <GameShell
      title="Mi credencial de explorador"
      subtitle="Pasaporte de Visitante"
      instructions="Escribí tu nombre, elegí tu personaje y mirá tu diploma."
      voiceScript="Escribí tu nombre y elegí un personaje para crear tu credencial de explorador digital."
      onBack={onBack}
    >
      <div className="passport-layout">
        <div className="form-card">
          <div className="field">
            <label className="field-label" htmlFor="passport-name">
              ¿Cómo te llamás?
            </label>
            <input
              id="passport-name"
              className="input-huge"
              value={name}
              onChange={(evento) => setName(evento.target.value)}
              maxLength={24}
              placeholder="Tu nombre"
            />
          </div>

          <div className="field">
            <span className="field-label">Elegí tu personaje</span>
            <div className="style-grid">
              {PASSPORT_STYLES.map((opcion) => (
                <button
                  key={opcion.id}
                  type="button"
                  className={`style-option${style === opcion.id ? ' is-active' : ''}`}
                  style={{ backgroundColor: opcion.color }}
                  onClick={() => setStyle(opcion.id)}
                  aria-pressed={style === opcion.id}
                >
                  <span className="style-option__emoji">{opcion.emoji}</span>
                  <span>{opcion.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="btn-row">
            <VoiceGuide
              text="Escribí tu nombre y elegí tu personaje."
              label="Escuchá qué hacer"
            />
          </div>

          <button
            type="button"
            className="btn btn--purple btn--huge"
            onClick={crearCredencial}
            disabled={!nombre}
          >
            🎓 Crear mi credencial
          </button>
        </div>

        {showDiploma ? (
          <div className="diploma">
            <span className="diploma__ribbon">Explorador Digital</span>

            <div className="diploma__avatar">
              {avatarFalló ? (
                <span
                  style={{ fontSize: '5rem', lineHeight: 1 }}
                  role="img"
                  aria-label="Personaje elegido"
                >
                  {PASSPORT_STYLES.find((opcion) => opcion.id === style)?.emoji}
                </span>
              ) : (
                <img
                  src={avatarUrl}
                  alt={`Avatar de ${name}`}
                  onError={() => setAvatarErrorUrl(avatarUrl)}
                />
              )}
            </div>

            <p className="diploma__title">Se otorga a</p>
            <p className="diploma__name">{name}</p>
            <p className="diploma__subtitle">
              por recorrer el Mundo Digital de Sala Azul
            </p>

            <div className="diploma__medals">
              {EJES.map((eje) =>
                completed.includes(eje.id) ? (
                  <span className="medal" key={eje.id}>
                    {eje.emoji} {eje.medal}
                  </span>
                ) : (
                  <span className="medal medal--empty" key={eje.id}>
                    🔒 {eje.shortTitle}
                  </span>
                )
              )}
            </div>

            <p className="diploma__footer">
              {EXHIBITION.institution} · Docente a cargo: {EXHIBITION.teacher}
            </p>

            <div className="diploma__actions">
              <button
                type="button"
                className="btn btn--small btn--primary"
                onClick={leerDiploma}
              >
                🔊 Leer mi diploma
              </button>
              <button
                type="button"
                className="btn btn--small"
                onClick={() => setShowDiploma(false)}
              >
                ✏️ Editar datos
              </button>
            </div>
          </div>
        ) : (
          <div className="passport-empty">
            <span className="passport-empty__emoji">🛂</span>
            <p>
              Escribí tu nombre y elegí un personaje para crear tu credencial de
              explorador digital.
            </p>
          </div>
        )}
      </div>
    </GameShell>
  )
}
