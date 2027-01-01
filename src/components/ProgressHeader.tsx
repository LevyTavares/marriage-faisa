import './components.scss'

interface ProgressHeaderProps {
  total: number
  goal: number
  isaiahTotal: number
  fabiolaTotal: number
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function IndividualProgress({ name, total, className }: { name: string; total: number; className: string }) {
  const goal = 5_000
  const progress = Math.min((total / goal) * 100, 100)

  return (
    <div className={`individual-progress individual-progress--${className}`}>
      <div className="individual-progress__label">
        <strong>{name}: {currency.format(total)} / {currency.format(goal)}</strong>
        <span>{progress.toFixed(1)}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={`Progresso de ${name}`}
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}

export default function ProgressHeader({ total, goal, isaiahTotal, fabiolaTotal }: ProgressHeaderProps) {
  const progress = Math.min((total / goal) * 100, 100)

  return (
    <header className="progress-header">
      <div className="eyebrow">NOSSA META · 2027</div>
      <div className="progress-header__title-row">
        <div>
          <h1>Um passo de cada vez.</h1>
          <p>Isaías &amp; Fabíola · nosso noivado e casamento</p>
        </div>
        <span className="progress-header__year">2027</span>
      </div>
      <div className="goal-card">
        <div className="goal-card__numbers">
          <div>
            <span className="eyebrow">JUNTOS JÁ GUARDAMOS</span>
            <strong>{currency.format(total)}</strong>
          </div>
          <div className="goal-card__target">
            <span className="eyebrow">NOSSA META</span>
            <strong>{currency.format(goal)}</strong>
          </div>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Progresso da meta"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="goal-card__footer">
          <span>{progress.toFixed(1)}% do caminho percorrido</span>
          <span>{currency.format(Math.max(goal - total, 0))} restantes</span>
        </div>
        <div className="individual-progress-list">
          <IndividualProgress className="isaias" name="Isaías" total={isaiahTotal} />
          <IndividualProgress className="fabiola" name="Fabíola" total={fabiolaTotal} />
        </div>
      </div>
    </header>
  )
}
