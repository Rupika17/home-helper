const MAP: Record<string, [string, string]> = {
  gft: ['#16a34a', '🥬'], restafval: ['#64748b', '🗑️'], papier: ['#2563eb', '📦'], pmd: ['#f97316', '🧴'],
  glas: ['#0891b2', '🍾'], textiel: ['#9333ea', '👕'], kerstboom: ['#22c55e', '🎄'],
}
export function look(title: string): [string, string] {
  const k = title.toLowerCase()
  for (const key of Object.keys(MAP)) if (k.startsWith(key)) return MAP[key]
  return ['#ea580c', '♻️']
}
export const GARBAGE_TYPES = ['GFT', 'Restafval', 'Papier', 'PMD', 'Glas', 'Textiel', 'Kerstboom']
