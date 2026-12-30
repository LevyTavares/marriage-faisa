import type { Author, Deposit, Milestone } from '../types'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error || `Falha na requisição (${response.status}).`)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const depositsApi = {
  list: () => request<Deposit[]>('/api/deposits'),
  create: (deposit: {
    author: Author
    amount: number
    note: string
    tile_id?: string | null
  }) => request<Deposit>('/api/deposits', { method: 'POST', body: JSON.stringify(deposit) }),
  remove: (id: string) =>
    request<void>(`/api/deposits?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
}

export const milestonesApi = {
  list: () => request<Milestone[]>('/api/milestones'),
  create: (milestone: { title: string; target_amount: number }) =>
    request<Milestone>('/api/milestones', {
      method: 'POST',
      body: JSON.stringify(milestone),
    }),
  updateCompleted: (id: string, completed: boolean) =>
    request<Milestone>('/api/milestones', {
      method: 'PATCH',
      body: JSON.stringify({ id, completed }),
    }),
  remove: (id: string) =>
    request<void>(`/api/milestones?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
