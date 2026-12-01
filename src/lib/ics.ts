// ICS parsing logic: reads VEVENT blocks (DTSTART + SUMMARY) from a .ics calendar file.
export type Pickup = { date: string; title: string }

export function parseICS(text: string): Pickup[] {
  const out: Pickup[] = []
  const t = text.replace(/\r?\n[ \t]/g, '') // unfold wrapped lines
  for (const block of t.split('BEGIN:VEVENT').slice(1)) {
    const d = block.match(/DTSTART[^:\r\n]*:(\d{4})(\d{2})(\d{2})/)
    const s = block.match(/SUMMARY[^:\r\n]*:(.*)/)
    if (d && s) out.push({ date: `${d[1]}-${d[2]}-${d[3]}`, title: s[1].trim().replace(/\\,/g, ',') })
  }
  return out
}
