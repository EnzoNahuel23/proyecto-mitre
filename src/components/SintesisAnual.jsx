import GameShell from './GameShell'
import VoiceGuide from './VoiceGuide'
import { EXHIBITION } from '../data/ejesContenidos'
import { SINTESIS } from '../data/sintesisAnual'

export default function SintesisAnual({ onBack }) {
  return (
    <GameShell
      title={SINTESIS.title}
      subtitle={`${SINTESIS.context} · ${EXHIBITION.institution}`}
      instructions={SINTESIS.intro}
      voiceScript={SINTESIS.intro}
      onBack={onBack}
    >
      <div className="sintesis-meta">
        <span className="status-pill">
          👩‍🏫 Docente a cargo: <strong>{SINTESIS.teacher}</strong>
        </span>
        <span className="status-pill">📚 {SINTESIS.pillars.length} pilares</span>
      </div>

      <div className="pillar-grid">
        {SINTESIS.pillars.map((pilar) => (
          <article
            key={pilar.number}
            className={`pillar-card pillar-card--${pilar.color}`}
          >
            <div className="pillar-card__top">
              <span className="pillar-card__number">{pilar.number}</span>
              <span className="pillar-card__emoji" aria-hidden="true">
                {pilar.emoji}
              </span>
              <VoiceGuide
                text={`${pilar.title}. ${pilar.text}`}
                label="Escuchar este pilar"
                compact
              />
            </div>

            <h2 className="pillar-card__title">{pilar.title}</h2>
            <p className="pillar-card__text">{pilar.text}</p>
          </article>
        ))}
      </div>
    </GameShell>
  )
}
