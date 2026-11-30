import { useCallback, useState } from 'react'
import { EJES, EXHIBITION } from './data/ejesContenidos'
import { Footer, Header } from './components/Header'
import VoiceGuide from './components/VoiceGuide'
import SintesisAnual from './components/SintesisAnual'
import Galeria from './components/Galeria'
import VisitorPassport from './components/VisitorPassport'
import HardwareGame from './games/HardwareGame'
import MouseKeyboardGame from './games/MouseKeyboardGame'
import PointillismCanvas from './games/PointillismCanvas'
import RobotLogicGame from './games/RobotLogicGame'
import { stopSpeech } from './utils/speech'

const GAMES = {
  hardware: HardwareGame,
  mouse: MouseKeyboardGame,
  arte: PointillismCanvas,
  logica: RobotLogicGame,
}

const WELCOME =
  'Bienvenidos al Mundo Digital. Elegí una isla del mapa, jugá y ganá medallas para tu credencial de explorador.'

function App() {
  const [view, setView] = useState('map')
  const [completed, setCompleted] = useState([])
  const [savedPassport, setSavedPassport] = useState(null)
  const [session, setSession] = useState(0)

  const goTo = useCallback((destination) => {
    stopSpeech()
    setView(destination)
  }, [])

  const handleComplete = useCallback((id) => {
    setCompleted((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    )
  }, [])

  const handleSavePassport = useCallback((passport) => {
    setSavedPassport(passport)
  }, [])

  const handleReset = useCallback(() => {
    stopSpeech()
    setView('map')
    setCompleted([])
    setSavedPassport(null)
    setSession((value) => value + 1)
  }, [])

  const ActiveGame = GAMES[view]

  if (ActiveGame) {
    const eje = EJES.find((item) => item.id === view)

    return (
      <div className="app-shell">
        <Header onReset={handleReset} completed={completed} />
        <main className="main">
          <ActiveGame
            key={`${view}-${session}`}
            onComplete={() => handleComplete(eje.id)}
            onBack={() => goTo('map')}
          />
        </main>
        <Footer />
      </div>
    )
  }

  if (view === 'sintesis') {
    return (
      <div className="app-shell">
        <Header onReset={handleReset} completed={completed} />
        <main className="main">
          <SintesisAnual onBack={() => goTo('map')} />
        </main>
        <Footer />
      </div>
    )
  }

  if (view === 'galeria') {
    return (
      <div className="app-shell">
        <Header onReset={handleReset} completed={completed} />
        <main className="main">
          <Galeria onBack={() => goTo('map')} />
        </main>
        <Footer />
      </div>
    )
  }

  if (view === 'passport') {
    return (
      <div className="app-shell">
        <Header onReset={handleReset} completed={completed} />
        <main className="main">
          <VisitorPassport
            key={`passport-${session}`}
            completed={completed}
            savedPassport={savedPassport}
            onSave={handleSavePassport}
            onBack={() => goTo('map')}
          />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Header onReset={handleReset} completed={completed} />

      <main className="main">
        <section className="screen screen--map">
          <div className="hero-banner">
            <div className="hero-banner__content">
              <span className="hero-banner__eyebrow">
                Feria · Sala Azul · {EXHIBITION.institution}
              </span>
              <h1 className="hero-banner__title">¡Bienvenidos al Mundo Digital!</h1>
              <p className="hero-banner__text">
                Elegí una isla, jugá y ganá medallas para tu credencial.
                Los grandes pueden leer las viñetas; los chicos pueden tocar 🔊.
              </p>
              <div style={{ marginTop: 14 }}>
                <VoiceGuide text={WELCOME} label="Escuchar bienvenida" large />
              </div>
            </div>
            <div className="hero-banner__mascot" aria-hidden="true">
              🤖
            </div>
          </div>

          <div className="passport-teaser">
            <div className="passport-teaser__icon" aria-hidden="true">
              🛂
            </div>
            <div className="passport-teaser__text">
              <h2 className="passport-teaser__title">Tu pasaporte de visitante</h2>
              <p className="passport-teaser__sub">
                Elegí tu personaje y llevate una foto con tus {completed.length} medallas.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--huge"
              onClick={() => goTo('passport')}
            >
              {savedPassport ? '🎓 Ver mi credencial' : '🎓 Crear mi credencial'}
            </button>
          </div>

          <div className="map-toolbar">
            <h2 className="map-toolbar__title">🗺️ El mapa de la aventura</h2>
            <span className="progress-pill">🏅 {completed.length}/4 medallas</span>
          </div>

          <div className="map-grid">
            {EJES.map((eje) => (
              <article key={eje.id} className={`island-card island-card--${eje.color}`}>
                <div className="island-card__top">
                  <span className="island-card__number">{eje.number}</span>
                  <div className="island-card__top-right">
                    <VoiceGuide
                      text={`${eje.title}. ${eje.gameIntro}`}
                      label="Escuchar esta isla"
                      compact
                    />
                    <span className="island-card__emoji" aria-hidden="true">
                      {eje.emoji}
                    </span>
                  </div>
                </div>

                <h3 className="island-card__title">{eje.title}</h3>
                <p className="island-card__tagline">{eje.tagline}</p>

                <ul className="bullet-list">
                  {eje.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>

                <div className="island-card__footer">
                  <button
                    type="button"
                    className="btn btn--huge btn--play"
                    onClick={() => goTo(eje.id)}
                  >
                    ¡JUGAR!
                  </button>
                  <span
                    className={`island-card__complete${completed.includes(eje.id) ? ' is-earned' : ''}`}
                    title={completed.includes(eje.id) ? eje.medal : 'Aún sin completar'}
                    aria-label={completed.includes(eje.id) ? eje.medal : 'Aún sin completar'}
                  >
                    {completed.includes(eje.id) ? '🏅' : '⭐'}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="passport-teaser galeria-teaser">
            <div className="passport-teaser__icon" aria-hidden="true">
              📸
            </div>
            <div className="passport-teaser__text">
              <h2 className="passport-teaser__title">Nuestros momentos en Sala Azul</h2>
              <p className="passport-teaser__sub">
                Una selección de fotos de nuestras clases.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--huge"
              onClick={() => goTo('galeria')}
            >
              📸 Abrir la galería
            </button>
          </div>

          <div className="passport-teaser sintesis-teaser">
            <div className="passport-teaser__icon" aria-hidden="true">
              📘
            </div>
            <div className="passport-teaser__text">
              <h2 className="passport-teaser__title">Síntesis Anual de Computación</h2>
              <p className="passport-teaser__sub">
                Los 4 pilares de la propuesta de Sala Azul, con lectura por voz.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--huge"
              onClick={() => goTo('sintesis')}
            >
              📖 Leer los pilares
            </button>
          </div>

        </section>
      </main>

      <Footer />
    </div>
  )
}

export default App
