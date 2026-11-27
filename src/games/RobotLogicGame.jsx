import { useEffect, useRef, useState } from 'react'
import GameShell from '../components/GameShell'
import { getEje } from '../data/ejesContenidos'
import { speak, stopSpeech } from '../utils/speech'

const DIRECCIONES = {
  up: { emoji: '⬆️', nombre: 'Arriba', fila: -1, col: 0 },
  right: { emoji: '➡️', nombre: 'Derecha', fila: 0, col: 1 },
  down: { emoji: '⬇️', nombre: 'Abajo', fila: 1, col: 0 },
  left: { emoji: '⬅️', nombre: 'Izquierda', fila: 0, col: -1 },
}

const NIVELES = [
  {
    nombre: 'Primeros pasos',
    size: 4,
    start: { fila: 3, col: 0 },
    goal: { fila: 1, col: 2 },
    walls: [],
    pista: 'Dos derechas y dos arribas.',
  },
  {
    nombre: 'Cuidado con el obstáculo',
    size: 4,
    start: { fila: 3, col: 0 },
    goal: { fila: 0, col: 3 },
    walls: ['2-3'],
    pista: 'Cruzá por abajo y subí por la derecha, esquivando el ladrillo.',
  },
  {
    nombre: 'El laberinto de la estrella',
    size: 5,
    start: { fila: 4, col: 0 },
    goal: { fila: 0, col: 4 },
    walls: ['0-1', '1-2', '2-4', '3-4', '3-3', '3-2'],
    pista: 'Subí por la izquierda, bajá un poco y cruzá por el medio.',
  },
]

const claveCelda = (fila, col) => `${fila}-${col}`

export default function RobotLogicGame({ onComplete, onBack }) {
  const eje = getEje('logica')

  const [indiceNivel, setIndiceNivel] = useState(0)
  const [pasos, setPasos] = useState([NIVELES[0].start])
  const [bloqueo, setBloqueo] = useState(null)
  const [moviendo, setMoviendo] = useState(null)
  const [nivelGanado, setNivelGanado] = useState(false)
  const [misionCompleta, setMisionCompleta] = useState(false)

  const timerMovimiento = useRef(null)
  const completadoRef = useRef(false)

  const nivel = NIVELES[indiceNivel]
  const robot = pasos[pasos.length - 1]
  const camino = pasos.slice(1).map((paso) => claveCelda(paso.fila, paso.col))

  useEffect(
    () => () => {
      if (timerMovimiento.current) clearTimeout(timerMovimiento.current)
      stopSpeech()
    },
    [],
  )

  const cargarNivel = (indice) => {
    if (timerMovimiento.current) clearTimeout(timerMovimiento.current)
    setIndiceNivel(indice)
    setPasos([NIVELES[indice].start])
    setBloqueo(null)
    setMoviendo(null)
    setNivelGanado(false)
    setMisionCompleta(false)
  }

  const senalarDireccion = (direccion) => {
    if (nivelGanado || misionCompleta) return

    const vector = DIRECCIONES[direccion]
    const siguiente = {
      fila: robot.fila + vector.fila,
      col: robot.col + vector.col,
    }

    speak(vector.nombre)

    if (
      siguiente.fila < 0 ||
      siguiente.fila >= nivel.size ||
      siguiente.col < 0 ||
      siguiente.col >= nivel.size
    ) {
      setBloqueo('borde')
      speak('¡Uy, chocamos con el borde! Probá otra flecha.')
      return
    }

    if (nivel.walls.includes(claveCelda(siguiente.fila, siguiente.col))) {
      setBloqueo('obstaculo')
      speak('¡Uy, hay un obstáculo! Probá otra flecha.')
      return
    }

    setBloqueo(null)
    setPasos((anteriores) => [...anteriores, siguiente])
    setMoviendo(claveCelda(siguiente.fila, siguiente.col))

    if (timerMovimiento.current) clearTimeout(timerMovimiento.current)
    timerMovimiento.current = setTimeout(() => {
      setMoviendo(null)
      timerMovimiento.current = null
    }, 350)

    if (siguiente.fila === nivel.goal.fila && siguiente.col === nivel.goal.col) {
      setNivelGanado(true)

      if (indiceNivel === NIVELES.length - 1) {
        setMisionCompleta(true)
        speak('¡Misión completa! El robot llegó a la estrella en los tres niveles.')

        if (!completadoRef.current) {
          completadoRef.current = true
          if (typeof onComplete === 'function') onComplete()
        }
      } else {
        speak('¡Llegó a la estrella! Ahora vamos por el nivel siguiente.')
      }
    }
  }

  const volverUnPaso = () => {
    if (nivelGanado || misionCompleta || pasos.length <= 1) return
    setPasos((anteriores) => anteriores.slice(0, -1))
    setBloqueo(null)
    setMoviendo(null)
    speak('Un pasito atrás.')
  }

  const repetirNivel = () => {
    cargarNivel(indiceNivel)
    speak('Volvemos al principio de este nivel.')
  }

  let estado = `🤖 Nivel ${indiceNivel + 1} de ${NIVELES.length} · ${pasos.length - 1} pasos`
  if (misionCompleta) estado = '🏆 ¡Misión completa!'
  else if (nivelGanado) estado = '⭐ ¡Nivel superado!'
  else if (bloqueo === 'borde') estado = '🚧 Chocamos con el borde. Probá otra flecha.'
  else if (bloqueo === 'obstaculo')
    estado = '🧱 Hay un obstáculo. Probá otra flecha.'

  const botonDireccion = (direccion) => (
    <button
      type="button"
      className="dpad__btn"
      onClick={() => senalarDireccion(direccion)}
      disabled={nivelGanado || misionCompleta}
      aria-label={DIRECCIONES[direccion].nombre}
    >
      {DIRECCIONES[direccion].emoji}
    </button>
  )

  return (
    <GameShell
      title={eje.gameTitle}
      subtitle={`${nivel.nombre} · Nivel ${indiceNivel + 1} de ${NIVELES.length}`}
      instructions={eje.gameIntro}
      voiceScript={eje.voiceScript}
      onBack={onBack}
    >
      <div className="status-bar">
        <span
          className={`status-pill${nivelGanado ? ' status-pill--done' : ''}`}
        >
          {estado}
        </span>
        <div className="progress-dots" aria-label="Niveles superados">
          {NIVELES.map((_, indice) => (
            <span
              key={indice}
              className={`progress-dots__dot${indice <= indiceNivel ? ' is-on' : ''}`}
            />
          ))}
        </div>
      </div>

      <div className="robot-layout">
        <div className="robot-stage">
          <div
            className={`robot-grid robot-grid--size-${nivel.size}`}
            style={{ gridTemplateColumns: `repeat(${nivel.size}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: nivel.size * nivel.size }, (_, indice) => {
              const fila = Math.floor(indice / nivel.size)
              const col = indice % nivel.size
              const clave = claveCelda(fila, col)
              const esRobot = robot.fila === fila && robot.col === col
              const esMeta = nivel.goal.fila === fila && nivel.goal.col === col
              const esObstaculo = nivel.walls.includes(clave)
              const esCamino = camino.includes(clave) && !esRobot && !esMeta

              const clases = ['grid-cell']
              if (esObstaculo) clases.push('is-wall')
              if (esCamino) clases.push('is-path')
              if (esMeta) clases.push('is-star')
              if (esRobot) clases.push('is-robot')
              if (moviendo === clave) clases.push('is-moving')

              const contenido = esRobot
                ? esMeta
                  ? '🤖⭐'
                  : '🤖'
                : esObstaculo
                  ? '🧱'
                  : esMeta
                    ? '⭐'
                    : ''

              return (
                <div className={clases.join(' ')} key={clave}>
                  {contenido}
                </div>
              )
            })}
          </div>
        </div>

        <div className="robot-controls">
          <div className="dpad">
            <span aria-hidden="true" />
            {botonDireccion('up')}
            <span aria-hidden="true" />
            {botonDireccion('left')}
            <div className="dpad__spacer" />
            {botonDireccion('right')}
            <span aria-hidden="true" />
            {botonDireccion('down')}
            <span aria-hidden="true" />
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn btn--small"
              onClick={volverUnPaso}
              disabled={nivelGanado || misionCompleta || pasos.length <= 1}
            >
              ↩️ Un paso atrás
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={repetirNivel}
              disabled={nivelGanado || misionCompleta}
            >
              🔄 Repetir nivel
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={() => speak(nivel.pista)}
              disabled={nivelGanado || misionCompleta}
            >
              💡 Escuchar pista
            </button>
          </div>

          <p className="robot-hint">💡 {nivel.pista}</p>
        </div>
      </div>

      {nivelGanado && (
        <div className="success-card">
          <div className="success-card__emoji">{misionCompleta ? '🏆' : '🎉'}</div>
          <h2 className="success-card__title">
            {misionCompleta ? '¡Misión completa!' : '¡Llegó a la estrella!'}
          </h2>
          <p className="success-card__text">
            {misionCompleta
              ? 'Completaste los 3 niveles. ¡Sos un pensador lógico!'
              : `¡Nivel ${indiceNivel + 1} superado! ¿Vamos por el siguiente?`}
          </p>
          <div className="btn-row">
            {!misionCompleta && (
              <button
                type="button"
                className="btn btn--success"
                onClick={() => cargarNivel(indiceNivel + 1)}
              >
                👉 Siguiente nivel
              </button>
            )}
            <button type="button" className="btn btn--success" onClick={onBack}>
              🗺️ Volver al mapa
            </button>
          </div>
        </div>
      )}
    </GameShell>
  )
}
