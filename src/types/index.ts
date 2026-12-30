export type Author = 'Isaías' | 'Fabíola'

export interface Deposit {
  id: string
  author: Author
  amount: number
  note: string | null
  tile_id: string | null
  created_at: string
}

export interface Milestone {
  id: string
  title: string
  target_amount: number
  completed: boolean
  created_at: string
}
