import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import GameShell from './GameShell'
import { EXHIBITION } from '../data/ejesContenidos'
import { GALERIA } from '../data/galeria'

const INTRO =
  'Una galería con momentos de nuestras clases en Sala Azul. Tocá una foto para verla grande y usá las flechas para recorrerla.'

const getColumnCount = () => {
  if (typeof window === 'undefined') return 4
  if (window.matchMedia('(max-width: 620px)').matches) return 2
  if (window.matchMedia('(max-width: 900px)').matches) return 3
  return 4
}

function useColumnCount() {
  const [count, setCount] = useState(getColumnCount)

  useEffect(() => {
    const queries = [
      window.matchMedia('(max-width: 620px)'),
      window.matchMedia('(max-width: 900px)'),
    ]
    const update = () => setCount(getColumnCount())

    queries.forEach((query) => query.addEventListener('change', update))
    return () => {
      queries.forEach((query) => query.removeEventListener('change', update))
    }
  }, [])

  return count
}

function Lightbox({ index, onClose, onPrevious, onNext }) {
  const closeButtonRef = useRef(null)
  const touchStartX = useRef(null)
  const photo = GALERIA[index]
  const total = GALERIA.length

  useEffect(() => {
    closeButtonRef.current?.focus()

    const neighbours = [
      GALERIA[(index + 1) % total],
      GALERIA[(index - 1 + total) % total],
    ]
    neighbours.forEach((item) => {
      const image = new Image()
      image.src = item.src
    })
  }, [index, total])

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const distance = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) < 55) return
    if (distance > 0) onPrevious()
    else onNext()
  }

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${index + 1} de ${total} de la galería`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox__top">
        <span className="lightbox__counter">
          📸 {index + 1} / {total}
        </span>
        <button
          ref={closeButtonRef}
          type="button"
          className="lightbox__close"
          onClick={onClose}
          aria-label="Cerrar la foto ampliada"
        >
          ✕ Cerrar
        </button>
      </div>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={onPrevious}
        aria-label="Foto anterior"
      >
        ←
      </button>

      <figure
        className="lightbox__stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          key={photo.id}
          className="lightbox__image"
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
        />
        <figcaption className="lightbox__caption">
          Momento {photo.number} · {EXHIBITION.title}
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={onNext}
        aria-label="Foto siguiente"
      >
        →
      </button>

      <p className="lightbox__hint">
        Usá las flechas del teclado o deslizá para ver más fotos.
      </p>
    </div>
  )
}

export default function Galeria({ onBack }) {
  const [openIndex, setOpenIndex] = useState(null)
  const lastTriggerRef = useRef(null)
  const isOpen = openIndex !== null
  const columnCount = useColumnCount()

  const columns = Array.from({ length: columnCount }, () => [])
  GALERIA.forEach((photo, index) => {
    columns[index % columnCount].push({ photo, index })
  })

  const closeLightbox = useCallback(() => {
    setOpenIndex(null)
    window.requestAnimationFrame(() => lastTriggerRef.current?.focus())
  }, [])

  const showPrevious = useCallback(() => {
    setOpenIndex((current) =>
      current === null ? current : (current - 1 + GALERIA.length) % GALERIA.length,
    )
  }, [])

  const showNext = useCallback(() => {
    setOpenIndex((current) =>
      current === null ? current : (current + 1) % GALERIA.length,
    )
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined

    const root = document.getElementById('root')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (root) root.inert = true

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox()
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      if (root) root.inert = false
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, closeLightbox, showPrevious, showNext])

  const openLightbox = (index, event) => {
    lastTriggerRef.current = event.currentTarget
    setOpenIndex(index)
  }

  return (
    <GameShell
      title="Nuestros momentos en Sala Azul"
      subtitle={`Galería de clases · ${EXHIBITION.institution}`}
      instructions={INTRO}
      voiceScript={INTRO}
      onBack={onBack}
    >
      <div className="galeria-grid" role="list">
        {columns.map((items, columnIndex) => (
          <div
            key={columnIndex}
            className="galeria-column"
            role="presentation"
          >
            {items.map(({ photo, index }) => (
              <div key={photo.id} className="galeria-card" role="listitem">
                <button
                  type="button"
                  className="galeria-card__button"
                  onClick={(event) => openLightbox(index, event)}
                  aria-label={`Ampliar la foto ${photo.number} de ${GALERIA.length}`}
                >
                  <img
                    src={photo.thumb}
                    srcSet={`${photo.thumb} ${Math.round(photo.width * 0.4)}w, ${photo.src} ${photo.width}w`}
                    sizes="(max-width: 620px) 50vw, (max-width: 900px) 33vw, 25vw"
                    width={photo.width}
                    height={photo.height}
                    alt={photo.alt}
                    loading={index < 8 ? 'eager' : 'lazy'}
                    fetchPriority={index < 4 ? 'high' : 'auto'}
                    decoding="async"
                  />
                  <span className="galeria-card__number" aria-hidden="true">
                    {String(photo.number).padStart(2, '0')}
                  </span>
                  <span className="galeria-card__zoom" aria-hidden="true">
                    🔍 Ampliar
                  </span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className="galeria-note">
        🖐️ Tocá una foto para verla grande. Podés pasar a la siguiente con las
        flechas o deslizando el dedo.
      </p>

      {isOpen &&
        createPortal(
          <Lightbox
            index={openIndex}
            onClose={closeLightbox}
            onPrevious={showPrevious}
            onNext={showNext}
          />,
          document.body,
        )}
    </GameShell>
  )
}
