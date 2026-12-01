export type Item = {
  id: string; name: string; qty: number; min_qty: number
  expiry: string | null; category: string | null; location: string | null; on_list: boolean
}
export type ShopItem = { id: string; name: string }
export type Reminder = { id: string; title: string; due: string; kind: 'garbage' | 'other' }
export type Household = { id: string; name: string; invite_code: string }
