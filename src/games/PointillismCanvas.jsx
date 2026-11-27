import { useCallback, useEffect, useRef, useState } from 'react'
import GameShell from '../components/GameShell'
import { getEje } from '../data/ejesContenidos'
import { speak, stopSpeech } from '../utils/speech'

const COLORES = [
  { nombre: 'azul', valor: '#2f80ff' },
  { nombre: 'rosa', valor: '#ff5c8a' },
  { nombre: 'amarillo', valor: '#ffd23f' },
  { nombre: 'verde', valor: '#2ecc71' },
  { nombre: 'violeta', valor: '#9b5cf6' },
  { nombre: 'negro', valor: '#1b2541' },
]

const TAMANOS = [
  { id: 'chico', etiqueta: '• Punto chico', radio: 5 },
  { id: 'grande', etiqueta: '● Punto grande', radio: 14 },
]

const PLANTILLAS = [
  { id: 'ninguna', etiqueta: 'Ninguna' },
  { id: 'sol', etiqueta: '☀️ Sol' },
  { id: 'robot', etiqueta: '🤖 Robot' },
  { id: 'flor', etiqueta: '🌸 Flor' },
]

const GUIA_COLOR = 'rgba(27, 37, 65, 0.18)'

function dibujarGuia(ctx, plantilla) {
  ctx.save()
  ctx.strokeStyle = GUIA_COLOR
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (plantilla === 'sol') {
    const centroX = 400
    const centroY = 220

    ctx.beginPath()
    ctx.arc(centroX, centroY, 95, 0, Math.PI * 2)
    ctx.stroke()

    for (let i = 0; i < 12; i += 1) {
      const angulo = (i * Math.PI * 2) / 12
      ctx.beginPath()
      ctx.moveTo(centroX + Math.cos(angulo) * 125, centroY + Math.sin(angulo) * 125)
      ctx.lineTo(centroX + Math.cos(angulo) * 165, centroY + Math.sin(angulo) * 165)
      ctx.stroke()
    }
  }

  if (plantilla === 'robot') {
    ctx.strokeRect(255, 125, 290, 225)
    ctx.strokeRect(215, 180, 40, 85)
    ctx.strokeRect(545, 180, 40, 85)

    ctx.beginPath()
    ctx.arc(340, 205, 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(460, 205, 22, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(400, 265, 45, Math.PI * 0.15, Math.PI * 0.85)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(400, 125)
    ctx.lineTo(400, 88)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(400, 76, 12, 0, Math.PI * 2)
    ctx.stroke()
  }

  if (plantilla === 'flor') {
    const centroX = 400
    const centroY = 180

    for (let i = 0; i < 5; i += 1) {
      ctx.save()
      ctx.translate(centroX, centroY)
      ctx.rotate((i * Math.PI * 2) / 5)
      ctx.beginPath()
      ctx.ellipse(0, -85, 42, 70, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    ctx.beginPath()
    ctx.arc(centroX, centroY, 45, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(centroX, centroY + 45)
    ctx.lineTo(centroX, 405)
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(355, 330, 45, 22, -0.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(445, 360, 45, 22, 0.5, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()
}

export default function PointillismCanvas({ onComplete, onBack }) {
  const eje = getEje('arte')
  const canvasRef = useRef(null)
  const pintandoRef = useRef(false)
  const obraCompletadaRef = useRef(false)

  const [selectedColor, setSelectedColor] = useState(COLORES[0].valor)
  const [radio, setRadio] = useState(TAMANOS[0].radio)
  const [tamanoActivo, setTamanoActivo] = useState(TAMANOS[0].id)
  const [plantilla, setPlantilla] = useState(PLANTILLAS[0].id)
  const [obraGuardada, setObraGuardada] = useState(null)

  const limpiarLienzo = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    dibujarGuia(ctx, plantilla)
  }, [plantilla])

  useEffect(() => {
    limpiarLienzo()
  }, [limpiarLienzo])

  useEffect(() => {
    return () => stopSpeech()
  }, [])

  const pintarPunto = (event) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const x = (event.clientX - rect.left) * canvas.width / rect.width
    const y = (event.clientY - rect.top) * canvas.height / rect.height
    const ctx = canvas.getContext('2d')

    ctx.beginPath()
    ctx.arc(x, y, radio, 0, Math.PI * 2)
    ctx.fillStyle = selectedColor
    ctx.fill()
  }

  const manejarPointerDown = (event) => {
    event.preventDefault()
    pintandoRef.current = true
    if (event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    pintarPunto(event)
  }

  const manejarPointerMove = (event) => {
    if (!pintandoRef.current) return
    event.preventDefault()
    pintarPunto(event)
  }

  const terminarPintado = (event) => {
    pintandoRef.current = false
    if (
      event.currentTarget.hasPointerCapture &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const guardarObra = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    setObraGuardada(canvas.toDataURL('image/png'))
    speak('¡Qué linda obra!')

    if (!obraCompletadaRef.current) {
      obraCompletadaRef.current = true
      if (typeof onComplete === 'function') onComplete()
    }
  }

  const pintarOtra = () => {
    setObraGuardada(null)
    limpiarLienzo()
  }

  return (
    <GameShell
      title={eje.gameTitle}
      subtitle={eje.tagline}
      instructions={eje.gameIntro}
      voiceScript={eje.voiceScript}
      onBack={onBack}
    >
      <div className="canvas-frame">
        <canvas
          className="paint-canvas"
          width={800}
          height={460}
          ref={canvasRef}
          onPointerDown={manejarPointerDown}
          onPointerMove={manejarPointerMove}
          onPointerUp={terminarPintado}
          onPointerLeave={terminarPintado}
          onPointerCancel={terminarPintado}
        />
      </div>

      <div className="tool-panel">
        <div className="tool-panel__group">
          <span className="tool-label">Colores</span>
          <div className="color-grid">
            {COLORES.map(({ nombre, valor }) => (
              <button
                key={valor}
                type="button"
                className={`color-swatch ${valor === selectedColor ? 'is-active' : ''}`}
                style={{ backgroundColor: valor }}
                aria-label={`Pintar con ${nombre}`}
                title={nombre}
                onClick={() => setSelectedColor(valor)}
              />
            ))}
          </div>
        </div>

        <div className="tool-panel__group">
          <span className="tool-label">Tamaño</span>
          <div className="size-options">
            {TAMANOS.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                className={`size-btn ${opcion.id === tamanoActivo ? 'is-active' : ''}`}
                aria-pressed={opcion.id === tamanoActivo}
                onClick={() => {
                  setTamanoActivo(opcion.id)
                  setRadio(opcion.radio)
                }}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>
        </div>

        <div className="tool-panel__group">
          <span className="tool-label">Figuras para rellenar</span>
          <div className="template-grid">
            {PLANTILLAS.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                className={`template-btn ${opcion.id === plantilla ? 'is-active' : ''}`}
                aria-pressed={opcion.id === plantilla}
                onClick={() => setPlantilla(opcion.id)}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="btn-row">
        <button type="button" className="btn btn--reset" onClick={limpiarLienzo}>
          🗑️ Borrar
        </button>
        <button type="button" className="btn btn--primary" onClick={guardarObra}>
          💾 Guardar obra
        </button>
        {obraGuardada && (
          <button type="button" className="btn" onClick={pintarOtra}>
            🔄 Pintar otra
          </button>
        )}
      </div>

      {obraGuardada && (
        <div className="art-preview">
          <img src={obraGuardada} alt="Obra de puntillismo" />
          <p className="success-card__text">Tu obra quedó guardada 💖</p>
        </div>
      )}

      {obraGuardada && (
        <div className="success-card">
          <div className="success-card__emoji" aria-hidden="true">
            🎉
          </div>
          <h2 className="success-card__title">¡Sos artista!</h2>
          <p className="success-card__text">
            Tu puntillismo ya forma parte de nuestra exhibición.
          </p>
          <button type="button" className="btn btn--success" onClick={onBack}>
            🗺️ Volver al mapa
          </button>
        </div>
      )}
    </GameShell>
  )
}
