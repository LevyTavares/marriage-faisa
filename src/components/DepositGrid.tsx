import type { Deposit } from '../types'
import './components.scss'

interface DepositGridProps {
  deposits: Deposit[]
  onSelectTile: (tileId: string) => void
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

const tiles = Array.from({ length: 100 }, (_, index) => {
  const number = index + 1
  return { id: `tile-${String(number).padStart(2, '0')}`, number }
})

export default function DepositGrid({ deposits, onSelectTile }: DepositGridProps) {
  const filled = new Set(deposits.flatMap((deposit) => (deposit.tile_id ? [deposit.tile_id] : [])))

  return (
    <section className="panel deposit-grid-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CARTELA DA META</span>
          <h2>100 passos de R$ 100</h2>
        </div>
        <span className="subtle-text">{filled.size}/100 preenchidos</span>
      </div>
      <p className="panel-description">
        Cada quadrinho vale R$ 100. Toque em um disponível para registrar esse passo.
      </p>
      <div className="deposit-grid" aria-label="Cartela de depósitos de cem reais">
        {tiles.map(({ id, number }) => {
          const isFilled = filled.has(id)
          return (
            <button
              className={`deposit-tile${isFilled ? ' deposit-tile--filled' : ''}`}
              key={id}
              type="button"
              disabled={isFilled}
              onClick={() => onSelectTile(id)}
              aria-label={`${isFilled ? 'Preenchido' : 'Registrar'} passo ${number}, ${currency.format(100)}`}
              title={`${currency.format(100)} · passo ${number}`}
            >
              {isFilled ? '✓' : number}
            </button>
          )
        })}
      </div>
      <div className="grid-legend">
        <span><i className="legend-dot legend-dot--open" /> Disponível</span>
        <span><i className="legend-dot legend-dot--filled" /> Concluído</span>
        <strong>Total da cartela: R$ 10.000</strong>
      </div>
    </section>
  )
}
