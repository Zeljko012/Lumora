// Shopify izvoz ima boje na engleskom ("black"); u aplikaciji ih prikazujemo na srpskom.

const COLOR_NAMES: Record<string, string> = {
  black: 'crna',
  white: 'bela',
  red: 'crvena',
  pink: 'roze',
  gray: 'siva',
  grey: 'siva',
  green: 'zelena',
  beige: 'bež',
  blue: 'plava',
  navy: 'teget',
  yellow: 'žuta',
  orange: 'narandžasta',
  purple: 'ljubičasta',
  brown: 'braon',
  gold: 'zlatna',
  silver: 'srebrna',
  transparent: 'providna',
}

const SWATCHES: Record<string, string> = {
  crna: '#1c1a17',
  bela: '#ffffff',
  crvena: '#c8352e',
  roze: '#f2a7bb',
  siva: '#9a9893',
  zelena: '#6f7f45',
  'maslinasto zelena': '#6b7256',
  bež: '#dcc9a8',
  plava: '#3d64c4',
  teget: '#23305a',
  žuta: '#f0c537',
  narandžasta: '#e8792d',
  ljubičasta: '#7d4fb0',
  braon: '#7a5032',
  zlatna: '#c9a54a',
  srebrna: '#c7c9cc',
}

export function translateColor(raw: string) {
  const key = raw.trim().toLowerCase()
  return COLOR_NAMES[key] ?? raw.trim()
}

export function swatch(color: string) {
  // "bež (ceo set)" → kružić za "bež"
  const key = color.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()
  return SWATCHES[key] ?? null
}

/**
 * Boje po figurama iz jednog teksta: "maska: siva, mislilac: bež" ili "bela + bež" → po jedan red za svaku figuru.
 * Obična boja (ili "bež (ceo set)") ostaje jedan red bez imena.
 */
export function colorParts(text: string): { name: string; color: string }[] {
  const named = text.split(/\s*,\s*/)
  if (named.length > 1 && named.every((p) => p.includes(':')))
    return named.map((p) => {
      const at = p.indexOf(':')
      const name = p.slice(0, at).trim()
      return { name: name ? name[0].toUpperCase() + name.slice(1) : '', color: p.slice(at + 1).trim() }
    })
  const plus = text.split(/\s+\+\s+/)
  if (plus.length > 1) return plus.map((color, n) => ({ name: `${n + 1}.`, color }))
  return [{ name: '', color: text }]
}
