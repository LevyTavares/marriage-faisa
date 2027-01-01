import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Author, Deposit } from '../types'
import './components.scss'

interface DepositGridProps {
  deposits: Deposit[]
  onCreateDeposit: (data: {
    author: Author
    amount: number
    note: string
    tile_id: string
  }) => Promise<void>
  onDeleteDeposit: (id: string) => Promise<void>
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const months = [
  { name: 'Janeiro', label: 'Jan/27', amount: 200 },
  { name: 'Fevereiro', label: 'Fev/27', amount: 240 },
  { name: 'Março', label: 'Mar/27', amount: 280 },
  { name: 'Abril', label: 'Abr/27', amount: 320 },
  { name: 'Maio', label: 'Mai/27', amount: 360 },
  { name: 'Junho', label: 'Jun/27', amount: 400 },
  { name: 'Julho', label: 'Jul/27', amount: 440 },
  { name: 'Agosto', label: 'Ago/27', amount: 480 },
  { name: 'Setembro', label: 'Set/27', amount: 520 },
  { name: 'Outubro', label: 'Out/27', amount: 560 },
  { name: 'Novembro', label: 'Nov/27', amount: 600 },
  { name: 'Dezembro', label: 'Dez/27', amount: 600 },
]

const people = [
  { author: 'Isaías', slug: 'isaias', className: 'isaias' },
  { author: 'Fabíola', slug: 'fabiola', className: 'fabiola' },
] as const

export default function DepositGrid({ deposits, onCreateDeposit, onDeleteDeposit }: DepositGridProps) {
  const [busyTiles, setBusyTiles] = useState<Set<string>>(() => new Set())
  const [error, setError] = useState('')
  const depositByTile = new Map(
    deposits.flatMap((deposit) => deposit.tile_id ? [[deposit.tile_id, deposit] as const] : []),
  )

  async function handleTileClick(
    tileId: string,
    deposit: Deposit | undefined,
    author: Author,
    amount: number,
    month: string,
  ) {
    if (busyTiles.has(tileId)) return

    if (deposit) {
      if (!window.confirm(`Desmarcar a caixinha de ${author} de ${month}?`)) return
    }

    setBusyTiles((current) => new Set(current).add(tileId))
    setError('')
    try {
      if (deposit) {
        await onDeleteDeposit(deposit.id)
      } else {
        await onCreateDeposit({
          author,
          amount,
          note: `Caixinha ${month}/2027`,
          tile_id: tileId,
        })
      }
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Não foi possível atualizar a caixinha.')
    } finally {
      setBusyTiles((current) => {
        const next = new Set(current)
        next.delete(tileId)
        return next
      })
    }
  }

  return (
    <section className="panel deposit-grid-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CAIXINHAS MENSAIS</span>
          <h2>Um mês de cada vez</h2>
        </div>
        <span className="subtle-text">2027 · R$ 5.000 por pessoa</span>
      </div>
      <p className="panel-description">
        Toque na caixinha para guardar o valor progressivo do mês para cada pessoa.
      </p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="deposit-months" aria-label="Caixinhas mensais de 2027">
        {months.map(({ name: month, label, amount }, monthIndex) => {
          const monthId = String(monthIndex + 1).padStart(2, '0')
          const monthDeposits = people.map(({ slug }) => depositByTile.get(`2027-${monthId}-${slug}`))
          const isComplete = monthDeposits.every(Boolean)

          return (
            <motion.article
              animate={{
                borderColor: isComplete ? 'rgba(201, 238, 114, 0.55)' : 'rgba(48, 51, 46, 1)',
              }}
              className={`deposit-month${isComplete ? ' deposit-month--complete' : ''}`}
              aria-label={`Caixinhas de ${month} de 2027`}
              key={month}
              layout
              transition={{ duration: 0.22 }}
            >
              <div className="deposit-month__heading">
                <h3>{label}</h3>
                {isComplete && <span className="deposit-month__complete" aria-label="Mês completo">✓</span>}
              </div>
              <div className="deposit-month__slots">
                {people.map(({ author, slug, className }, personIndex) => {
                  const tileId = `2027-${monthId}-${slug}`
                  const deposit = monthDeposits[personIndex]
                  const isBusy = busyTiles.has(tileId)

                  return (
                    <motion.button
                      animate={{ opacity: 1, scale: 1 }}
                      aria-label={`${deposit ? 'Desmarcar' : 'Guardar'} ${currency.format(amount)} de ${author} em ${month}${deposit ? ', já paga' : ''}`}
                      className={`deposit-slot deposit-slot--${className}${deposit ? ' is-paid' : ''}`}
                      disabled={isBusy}
                      initial={{ opacity: 0.7, scale: 0.96 }}
                      key={deposit?.id ?? tileId}
                      onClick={() => void handleTileClick(tileId, deposit, author, amount, month)}
                      title={`${author} · ${currency.format(amount)}${deposit ? ' · clique para desmarcar' : ''}`}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="deposit-slot__author">{author}</span>
                      <span className="deposit-slot__amount">
                        {deposit ? '✓ ' : ''}{currency.format(amount)}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.article>
          )
        })}
      </div>
      <div className="grid-legend">
        <span><i className="legend-dot legend-dot--open" /> Disponível</span>
        <span><i className="legend-dot legend-dot--isaiah" /> Isaías</span>
        <span><i className="legend-dot legend-dot--fabiola" /> Fabíola</span>
        <strong>Meta conjunta: R$ 10.000</strong>
      </div>
      <p className="flexibility-note">
        Os valores são flexíveis: imprevistos podem ser compensados nos meses seguintes ou com depósitos livres até o início de 2028.
      </p>
    </section>
  )
}
