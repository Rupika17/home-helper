// PDF.js: extracts text from a garbage-calendar PDF (month grid or simple list) and finds pickup dates.
import * as pdfjs from 'pdfjs-dist'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { pad } from './dates'
import type { Pickup } from './ics'

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc

type G = { p: number; x: number; y: number; s: string }
const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
const WD = /(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)\s+(\d{1,2})\s+(.+)/i

function clean(t: string): string {
  t = t.replace(/[….]+$/, '').trim()
  if (/^kerstbo/i.test(t)) return 'Kerstboom'
  return t.length <= 3 ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1).toLowerCase()
}

// Month-grid calendars: assign each text item to the month heading above it, then read "Vrijdag 2 GFT" rows.
function parseGrid(items: G[]): Pickup[] {
  const yearItem = items.find((g) => /^20\d\d$/.test(g.s))
  const year = yearItem ? +yearItem.s : new Date().getFullYear()
  const isMonth = (g: G) => MONTHS.includes(g.s.toLowerCase())
  const heads = items.filter(isMonth)
  if (!heads.length) return []
  const rows = new Map<string, { h: G; a: G[] }>()
  for (const g of items) {
    if (isMonth(g)) continue
    let c = heads.filter((h) => h.p === g.p && h.x <= g.x + 3 && h.y >= g.y)
    if (!c.length) continue
    const mx = Math.max(...c.map((h) => h.x))
    c = c.filter((h) => Math.abs(h.x - mx) < 4)
    const b = c.reduce((a, h) => (h.y - g.y < a.y - g.y ? h : a))
    const k = `${b.p}|${b.x}|${b.y}|${Math.round(g.y / 4)}`
    let e = rows.get(k)
    if (!e) { e = { h: b, a: [] }; rows.set(k, e) }
    e.a.push(g)
  }
  const out: Pickup[] = []
  for (const { h, a } of rows.values()) {
    const line = a.sort((p, q) => p.x - q.x).map((g) => g.s).join(' ').replace(/\s+/g, ' ')
    const m = line.match(WD)
    const title = m ? clean(m[3]) : ''
    if (m && title) out.push({ date: `${year}-${pad(MONTHS.indexOf(h.s.toLowerCase()) + 1)}-${pad(+m[2])}`, title })
  }
  return out
}

// Plain lines such as "2026-11-12 GFT" or "12-11-2026 Papier" (also used for pasted text).
export function parseLines(text: string): Pickup[] {
  const out: Pickup[] = []
  for (const l of text.split(/\r?\n/)) {
    let m = l.match(/(\d{4})-(\d{2})-(\d{2})\s+(.+)/)
    if (m) { out.push({ date: `${m[1]}-${m[2]}-${m[3]}`, title: m[4].trim() }); continue }
    m = l.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\s+(.+)/)
    if (m) out.push({ date: `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`, title: m[4].trim() })
  }
  return out
}

export async function readPdf(file: File): Promise<Pickup[]> {
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
  const items: G[] = []
  const lines: string[] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent()
    const rows = new Map<number, { x: number; s: string }[]>()
    for (const it of content.items) {
      if (!('str' in it) || !it.str.trim()) continue
      const x = it.transform[4], y = it.transform[5]
      items.push({ p, x, y, s: it.str.trim() })
      const r = Math.round(y / 3)
      const row = rows.get(r) ?? []
      row.push({ x, s: it.str })
      rows.set(r, row)
    }
    ;[...rows.entries()].sort((a, b) => b[0] - a[0]).forEach(([, r]) => lines.push(r.sort((a, b) => a.x - b.x).map((c) => c.s).join(' ').replace(/\s+/g, ' ').trim()))
  }
  const grid = parseGrid(items)
  return grid.length ? grid : parseLines(lines.join('\n'))
}
