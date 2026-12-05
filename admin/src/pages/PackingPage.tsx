import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, DEFAULT_SETTINGS } from '../db'
import { Icon } from '../components/Icon'
import { Segmented, TopBar } from '../components/ui'
import { OrderCard } from '../components/OrderBits'
import { PrintSheet } from '../components/PrintSheet'
import { ColorLines } from '../components/ColorLines'
import { packProgress, setMade } from '../lib/orders'
import { plural } from '../lib/format'
import { Loading } from '../components/Guard'
import { Thumb, useItemImage } from '../components/ItemThumb'

type Range = 'sve' | 'danas'

interface Group {
  img: string
  key: string
  title: string
  color: string
  size: string
  qty: number
  make: number
  made: number
  orders: { id: string; itemId: string; number: number; name: string; qty: number; made: boolean }[]
}

export default function PackingPage() {
  const orders = useLiveQuery(() => db.orders.where('status').anyOf('nova', 'spakovano').toArray(), [])
  const products = useLiveQuery(() => db.products.toArray(), [])
  const settings = useLiveQuery(() => db.settings.get('main'), []) ?? DEFAULT_SETTINGS
  const [range, setRange] = useState<Range>('sve')
  const [open, setOpen] = useState<string | null>(null)
  const [printing, setPrinting] = useState(false)
  const imageOf = useItemImage()

  const pending = useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return (orders ?? [])
      .filter((o) => !o.deletedAt && (range === 'sve' || o.createdAt >= start.getTime()))
      .sort((a, b) => a.createdAt - b.createdAt)
  }, [orders, range])

  const toPack = pending.filter((o) => !packProgress(o).all)
  const ready = pending.filter((o) => packProgress(o).all)

  const groups = useMemo(() => {
    const stock = new Map<string, number>()
    for (const p of products ?? []) for (const v of p.variants) stock.set(v.id, v.stock)
    const m = new Map<string, Group>()
    for (const o of toPack)
      for (const i of o.items) {
        if (i.packed) continue
        const key = i.variantId ?? `${i.title}|${i.color}|${i.size}`
        const g = m.get(key) ?? { img: imageOf(i), key, title: i.title, color: i.color, size: i.size, qty: 0, make: 0, made: 0, orders: [] }
        g.qty += i.qty
        if (i.made) g.made += i.qty
        g.orders.push({ id: o.id, itemId: i.id, number: o.number, name: o.customer.name, qty: i.qty, made: !!i.made })
        m.set(key, g)
      }
    for (const g of m.values()) {
      const s = stock.get(g.key)
      if (s == null) continue
      // zaliha je već umanjena za porudžbine, pa minus znači koliko komada fali (manje ono što je već napravljeno)
      const short = settings.deductStock ? Math.min(g.qty, Math.max(0, -s)) : Math.max(0, g.qty - s)
      g.make = Math.max(0, short - g.made)
    }
    return [...m.values()].sort((a, b) => a.title.localeCompare(b.title, 'sr') || a.color.localeCompare(b.color, 'sr') || a.size.localeCompare(b.size, 'sr'))
  }, [toPack, products, settings.deductStock])

  if (!orders) return <Loading />
  const totalPcs = groups.reduce((s, g) => s + g.qty, 0)
  const totalMake = groups.reduce((s, g) => s + g.make, 0)
  const totalMade = groups.reduce((s, g) => s + g.made, 0)
  const markMade = (refs: Group['orders'], made: boolean) => {
    navigator.vibrate?.(15)
    void setMade(refs.map((r) => ({ orderId: r.id, itemId: r.itemId })), made)
  }

  return (
    <div className="page">
      <TopBar title="Pakovanje" sub={`${toPack.length} ${plural(toPack.length, 'porudžbina čeka', 'porudžbine čekaju', 'porudžbina čeka')} pakovanje`} />

      <div className="btn-row" style={{ marginBottom: 12 }}>
        <button className="btn small" disabled={!pending.length} onClick={() => setPrinting(true)}>
          <Icon name="printer" /> Štampaj sve ({pending.length})
        </button>
        <Link to="/predaja" className="btn small">
          <Icon name="truck" /> Spisak za kurira
        </Link>
      </div>

      <Segmented
        value={range}
        onChange={setRange}
        options={[
          { id: 'sve', label: 'Sve na čekanju' },
          { id: 'danas', label: 'Samo današnje' },
        ]}
      />

      <div className="section">
        <div className="section-title">
          <span className="grow">Treba spakovati</span>
          {totalPcs > 0 && (
            <span style={{ textTransform: 'none', letterSpacing: 0 }}>
              {totalPcs} kom{totalMade > 0 ? ` · napravljeno ${totalMade}` : ''}
              {totalMake > 0 ? ` · napraviti ${totalMake}` : ''}
            </span>
          )}
        </div>
        {groups.length === 0 ? (
          <div className="notice green">
            <Icon name="check" />
            <span className="grow">
              <b>Sve je spakovano.</b> Nema ništa na čekanju.
            </span>
          </div>
        ) : (
          <div className="list">
            {groups.map((g) => (
              <div key={g.key} className={`sum-item ${g.made === g.qty ? 'made' : ''}`}>
                <button type="button" className="sum-row" style={{ width: '100%', background: 'none', border: 0, textAlign: 'left' }} onClick={() => setOpen(open === g.key ? null : g.key)}>
                  <Thumb src={g.img} size={56} />
                  <span className="main">
                    <span className="name" style={{ display: 'block' }}>
                      {g.title}
                    </span>
                    <span className="opts">
                      <ColorLines color={g.color} size={g.size} />
                    </span>
                    <span className="small muted" style={{ display: 'block' }}>
                      {g.orders.length} {plural(g.orders.length, 'porudžbina', 'porudžbine', 'porudžbina')}
                    </span>
                    {g.make > 0 && <span className="make">Napraviti: {g.make}</span>}
                  </span>
                  <span className="qty">×{g.qty}</span>
                </button>
                <div className="made-wrap">
                  <button type="button" className="made-btn" onClick={() => markMade(g.orders, g.made < g.qty)} aria-pressed={g.made === g.qty}>
                    {g.made === g.qty ? (
                      <>
                        <Icon name="check" /> Napravljeno
                      </>
                    ) : g.made > 0 ? (
                      `Napravljeno ${g.made} od ${g.qty} · označi sve`
                    ) : (
                      'Označi kao napravljeno'
                    )}
                  </button>
                </div>
                {open === g.key && (
                  <div style={{ padding: '0 14px 12px' }}>
                    {g.orders.map((o) => (
                      <div key={o.itemId} className="made-order">
                        <Link to={`/porudzbina/${o.id}`} className="list-row" style={{ minHeight: 44, padding: '6px 0' }}>
                          <span className="main">
                            #{o.number} · {o.name}
                          </span>
                          <strong>×{o.qty}</strong>
                        </Link>
                        <button type="button" className="made-btn mini" onClick={() => markMade([o], !o.made)} aria-pressed={o.made}>
                          {o.made ? '✓ Napravljeno' : 'Napravljeno?'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {toPack.length > 0 && (
        <div className="section">
          <div className="section-title">Porudžbine za pakovanje</div>
          {toPack.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      )}

      {ready.length > 0 && (
        <div className="section">
          <div className="section-title">Spakovano, čeka slanje</div>
          {ready.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      )}

      {printing && <PrintSheet orders={pending} onClose={() => setPrinting(false)} />}
    </div>
  )
}
