import { useCallback, useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import DepositGrid from './components/DepositGrid'
import HistoryList from './components/HistoryList'
import ProgressHeader from './components/ProgressHeader'
import QuickAddForm from './components/QuickAddForm'
import Timeline from './components/Timeline'
import { depositsApi, milestonesApi } from './services/api'
import type { Author, Deposit, Milestone } from './types'

const goal = 10_000
const tabs = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'history', label: 'Histórico' },
  { id: 'timeline', label: 'Marcos' },
] as const

type TabId = (typeof tabs)[number]['id']

function celebrate() {
  confetti({
    particleCount: 85,
    spread: 65,
    origin: { y: 0.72 },
    colors: ['#c9ee72', '#f1f0e9', '#8cae48'],
  })
}

export default function App() {
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [author, setAuthor] = useState<Author>('Isaías')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [nextDeposits, nextMilestones] = await Promise.all([
        depositsApi.list(),
        milestonesApi.list(),
      ])
      setDeposits(nextDeposits)
      setMilestones(nextMilestones)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Não foi possível carregar os dados.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialLoadId = window.setTimeout(() => void loadData(), 0)
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadData()
    }, 15_000)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void loadData()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.clearTimeout(initialLoadId)
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [loadData])

  const total = deposits.reduce((sum, deposit) => sum + Number(deposit.amount), 0)
  const isaiahTotal = deposits
    .filter((deposit) => deposit.author === 'Isaías')
    .reduce((sum, deposit) => sum + Number(deposit.amount), 0)
  const fabiolaTotal = deposits
    .filter((deposit) => deposit.author === 'Fabíola')
    .reduce((sum, deposit) => sum + Number(deposit.amount), 0)

  async function createDeposit(data: {
    author: Author
    amount: number
    note: string
    tile_id?: string | null
  }) {
    const createdDeposit = await depositsApi.create(data)
    setDeposits((current) => [createdDeposit, ...current])
    celebrate()
    void loadData()
  }

  async function deleteDeposit(id: string) {
    try {
      await depositsApi.remove(id)
      void loadData()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Não foi possível excluir o depósito.')
    }
  }

  async function createMilestone(data: { title: string; target_amount: number }) {
    await milestonesApi.create(data)
    void loadData()
  }

  async function toggleMilestone(milestone: Milestone) {
    try {
      await milestonesApi.updateCompleted(milestone.id, !milestone.completed)
      if (!milestone.completed) celebrate()
      void loadData()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Não foi possível atualizar o marco.')
    }
  }

  async function deleteMilestone(id: string) {
    try {
      await milestonesApi.remove(id)
      void loadData()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Não foi possível excluir o marco.')
    }
  }

  return (
    <div className="app-shell">
      <ProgressHeader
        fabiolaTotal={fabiolaTotal}
        goal={goal}
        isaiahTotal={isaiahTotal}
        total={total}
      />
      {error && <div className="app-error" role="alert">{error}</div>}
      <nav className="tabs" aria-label="Seções do aplicativo">
        {tabs.map((tab) => (
          <button
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={activeTab === tab.id ? 'tab is-active' : 'tab'}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {loading ? (
        <div className="loading-state">Carregando nossa meta…</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.main
            animate={{ opacity: 1, y: 0 }}
            className="app-content"
            exit={{ opacity: 0, y: 8 }}
            initial={{ opacity: 0, y: 8 }}
            key={activeTab}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'overview' && (
              <div className="dashboard-grid">
                <QuickAddForm
                  author={author}
                  onAuthorChange={setAuthor}
                  onSubmit={createDeposit}
                />
                <DepositGrid
                  deposits={deposits}
                  onCreateDeposit={createDeposit}
                  onDeleteDeposit={deleteDeposit}
                />
              </div>
            )}
            {activeTab === 'history' && <HistoryList deposits={deposits} onDelete={deleteDeposit} />}
            {activeTab === 'timeline' && (
              <Timeline
                milestones={milestones}
                onCreate={createMilestone}
                onDelete={deleteMilestone}
                onToggle={toggleMilestone}
              />
            )}
          </motion.main>
        </AnimatePresence>
      )}
      <footer className="app-footer">Feito com carinho, para o nosso futuro. ♡</footer>
    </div>
  )
}
