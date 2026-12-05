import { colorParts } from '../lib/colors'
import { ColorDot } from './ui'

/** Boja stavke. Kod setova i parova svaka figura ide u svoj red, sa svojim kružićem. */
export function ColorLines({ color, size }: { color: string; size?: string }) {
  const parts = colorParts(color)
  if (parts.length < 2)
    return (
      <span className="color-line">
        {color && <ColorDot color={color} />}
        <span>{[color, size].filter(Boolean).join(' · ') || '—'}</span>
      </span>
    )
  return (
    <span className="color-lines">
      {parts.map((p, n) => (
        <span className="color-line" key={n}>
          <ColorDot color={p.color} />
          <span>
            {p.name && `${p.name}${p.name.endsWith('.') ? '' : ':'} `}
            <b>{p.color}</b>
          </span>
        </span>
      ))}
      {size && <span className="color-line">{size}</span>}
    </span>
  )
}
