import { useMemo, useState } from 'react'
import type { Author, Deposit } from '../types'
import './components.scss'

interface HistoryListProps {
  deposits: Deposit[]
  onDelete: (id: string) => Promise<void>
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
type AuthorFilter = 'Todos' | Author

export default function HistoryList({ deposits, onDelete }: HistoryListProps) {
  const [filter, setFilter] = useState<AuthorFilter>('Todos')
  const filteredDeposits = useMemo(
    () => deposits.filter((deposit) => filter === 'Todos' || deposit.author === filter),
    [deposits, filter],
  )

  function exportCsv() {
    const rows = [
      ['Data', 'Autor', 'Valor', 'Anotação'],
      ...filteredDeposits.map((deposit) => [
        new Date(deposit.created_at).toLocaleString('pt-BR'),
        deposit.author,
        deposit.amount.toFixed(2).replace('.', ','),
        deposit.note ?? '',
      ]),
    ]
    const content = `\uFEFF${rows.map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(';')).join('\n')}`
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'nossa-meta-2027-depositos.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel history-panel">
      <div className="section-heading history-heading">
        <div>
          <span className="eyebrow">CADA PASSO CONTA</span>
          <h2>Histórico de depósitos</h2>
        </div>
        <button className="secondary-button" disabled={filteredDeposits.length === 0} onClick={exportCsv} type="button">
          Exportar CSV
        </button>
      </div>
      <div className="filter-row" aria-label="Filtrar por autor">
        {(['Todos', 'Isaías', 'Fabíola'] as const).map((option) => (
          <button
            className={filter === option ? 'filter-chip is-active' : 'filter-chip'}
            key={option}
            onClick={() => setFilter(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>
      {filteredDeposits.length === 0 ? (
        <div className="empty-state">Ainda não há depósitos por aqui. O primeiro passo é de vocês.</div>
      ) : (
        <ul className="history-list">
          {filteredDeposits.map((deposit) => (
            <li className="history-item" key={deposit.id}>
              <span className="history-item__icon" aria-hidden="true">↗</span>
              <div className="history-item__details">
                <strong>{deposit.author}</strong>
                <span>{deposit.note || 'Depósito para nossa meta'} · {new Date(deposit.created_at).toLocaleDateString('pt-BR')}</span>
              </div>
              <strong className="history-item__amount">{currency.format(deposit.amount)}</strong>
              <button
                className="icon-button"
                onClick={() => void onDelete(deposit.id)}
                type="button"
                aria-label={`Excluir depósito de ${currency.format(deposit.amount)}`}
                title="Excluir depósito"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
