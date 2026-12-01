// Reminders. In the browser: Notification API (while the app is open).
// In the iOS/Android app (Capacitor): local notifications scheduled on the phone, so they fire even when the app is closed.
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import type { Item, Reminder } from '../types'
import { daysUntil, iso } from './dates'

const native = Capacitor.isNativePlatform()

export async function askPermission(): Promise<string> {
  if (native) return (await LocalNotifications.requestPermissions()).display
  return 'Notification' in window ? Notification.requestPermission() : 'denied'
}

// ---- Browser version: one batch per day while the app is open ----
function notifyBrowser(items: Item[], reminders: Reminder[]) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const key = 'notified-' + iso(new Date())
  if (localStorage.getItem(key)) return
  const msg: string[] = []
  for (const r of reminders) {
    const d = daysUntil(r.due)
    if (d === 0 || d === 1) msg.push(`${r.kind === 'garbage' ? '🗑️' : '🔔'} ${r.title} ${d ? 'tomorrow' : 'today'}`)
  }
  for (const i of items) {
    if (!i.expiry || i.qty <= 0) continue
    const d = daysUntil(i.expiry)
    if (d <= 3) msg.push(`⏰ ${i.name} ${d < 0 ? 'has expired' : d === 0 ? 'expires today' : `expires in ${d} days`}`)
  }
  if (msg.length) { new Notification('Home Helper', { body: msg.join('\n') }); localStorage.setItem(key, '1') }
}

// ---- Native version: schedule upcoming reminders on the phone ----
const at = (date: string, daysBefore: number, hour: number) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d - daysBefore, hour, 0, 0)
}

async function scheduleNative(items: Item[], reminders: Reminder[]) {
  const perm = await LocalNotifications.checkPermissions()
  if (perm.display !== 'granted') return
  const pending = await LocalNotifications.getPending()
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications })

  const jobs: { at: Date; title: string; body: string }[] = []
  for (const r of reminders) {
    if (r.kind === 'garbage') jobs.push({ at: at(r.due, 1, 19), title: '🗑️ Garbage tomorrow', body: r.title })
    else jobs.push({ at: at(r.due, 0, 9), title: '🔔 Reminder', body: r.title })
  }
  for (const i of items) {
    if (i.expiry && i.qty > 0) jobs.push({ at: at(i.expiry, 1, 9), title: '⏰ Expiring tomorrow', body: i.name })
  }
  const now = Date.now()
  const notifications = jobs
    .filter((j) => j.at.getTime() > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 60) // iOS keeps at most 64 pending local notifications
    .map((j, k) => ({ id: k + 1, title: j.title, body: j.body, schedule: { at: j.at } }))
  if (notifications.length) await LocalNotifications.schedule({ notifications })
}

export function runReminders(items: Item[], reminders: Reminder[]) {
  if (native) scheduleNative(items, reminders).catch(() => {})
  else notifyBrowser(items, reminders)
}
