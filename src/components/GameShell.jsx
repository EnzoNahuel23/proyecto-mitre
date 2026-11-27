import VoiceGuide from './VoiceGuide'

/**
 * Shared frame for the four games: back button, big title and voice guide.
 */
export default function GameShell({
  title,
  subtitle,
  instructions,
  voiceScript,
  onBack,
  children,
}) {
  return (
    <section className="screen">
      <header className="game-header">
        <button type="button" className="btn btn--back btn--small" onClick={onBack}>
          ← Volver al mapa
        </button>

        <div className="game-header__title-wrap">
          <h1 className="game-header__title">{title}</h1>
          {subtitle && <p className="game-header__subtitle">{subtitle}</p>}
        </div>

        <VoiceGuide
          text={`${title}. ${voiceScript || instructions || ''}`}
          label="Escuchar consigna"
        />
      </header>

      <div className="game-board">
        {instructions && (
          <div className="game-board__intro">
            <p className="game-board__intro-text">{instructions}</p>
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
