import { EJES, EXHIBITION } from '../data/ejesContenidos'

const NOMBRES_COLOR = {
  blue: 'azul',
  red: 'roja',
  green: 'verde',
  yellow: 'amarilla',
}

export function Header({ onReset, completed = [], totalStations = EJES.length }) {
  const ganadas = new Set(completed)
  const medallas = EJES.slice(0, totalStations)

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="brand">
          <div className="brand__icon" aria-hidden="true">
            🤖
          </div>
          <div className="brand__text">
            <div className="brand__title">{EXHIBITION.title}</div>
            <div className="brand__subtitle">{EXHIBITION.institution}</div>
          </div>
        </div>

        <div className="topbar__actions">
          <div
            className="medal-track"
            role="group"
            aria-label={`Medallas obtenidas: ${ganadas.size} de ${medallas.length}`}
          >
            {medallas.map((eje) => {
              const ganada = ganadas.has(eje.id)
              const color = NOMBRES_COLOR[eje.medalColor] || eje.medalColor

              return (
                <span
                  key={eje.id}
                  className={`medal-chip medal-chip--${eje.medalColor}${ganada ? ' is-earned' : ''}`}
                  role="img"
                  aria-label={
                    ganada
                      ? `${eje.medal}, medalla ${color} ganada`
                      : `${eje.medal}, medalla ${color} aún sin ganar`
                  }
                  title={
                    ganada
                      ? `${eje.medal} · medalla ${color}`
                      : `${eje.medal} · jugá para ganarla`
                  }
                >
                  <span aria-hidden="true">{eje.emoji}</span>
                </span>
              )
            })}
          </div>
          <button
            type="button"
            className="btn btn--reset btn--small"
            onClick={onReset}
            title="Borrar el progreso y empezar con otro visitante"
          >
            🔄 Reiniciar partida
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <span className="footer__credit">
          Docente a cargo: <strong>{EXHIBITION.teacher}</strong>
        </span>
        <span>{EXHIBITION.institution} · Sala Azul</span>
      </div>
    </footer>
  )
}
