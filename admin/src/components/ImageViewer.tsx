import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

/** Veća verzija slike sa sajta (.../1.webp → .../1-lg.webp); za ostale adrese ostaje ista. */
const large = (src: string) => src.replace(/(\/images\/products\/[^?]*?)(?<!-lg)\.webp/, '$1-lg.webp')

/** Slika preko celog ekrana. Uvećava se i sa dva prsta; zatvara se dodirom, dugmetom ✕, tasterom Esc ili „nazad“. */
export function ImageViewer({ src, title, note, onClose }: { src: string; title: string; note?: string; onClose: () => void }) {
  const [url, setUrl] = useState(() => large(src))

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', key)
    }
  }, [onClose])

  return createPortal(
    <div className="viewer" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      {/* ako veće slike nema (ili nema interneta), prikaže se ona koja je već sačuvana */}
      <img src={url} alt={title} onError={() => url !== src && setUrl(src)} />
      <button type="button" className="viewer-close" aria-label="Zatvori sliku" autoFocus>
        <Icon name="close" />
      </button>
      <div className="viewer-caption">
        <b>{title}</b>
        {note && <span>{note}</span>}
      </div>
    </div>,
    document.body,
  )
}
