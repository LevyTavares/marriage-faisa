import { useState, type FormEvent } from 'react'
import type { Milestone } from '../types'
import './components.scss'

interface TimelineProps {
  milestones: Milestone[]
  onCreate: (data: { title: string; target_amount: number }) => Promise<void>
  onToggle: (milestone: Milestone) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Timeline({ milestones, onCreate, onToggle, onDelete }: TimelineProps) {
  const [title, setTitle] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsedTarget = Number(targetAmount || 0)
    if (!title.trim() || !Number.isFinite(parsedTarget) || parsedTarget < 0) {
      setError('Confira o nome e o valor do marco.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await onCreate({ title: title.trim(), target_amount: parsedTarget })
      setTitle('')
      setTargetAmount('')
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Não foi possível criar o marco.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel timeline-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">O CAMINHO ATÉ O SIM</span>
          <h2>Nossos marcos</h2>
        </div>
        <span className="timeline-count">{milestones.filter((item) => item.completed).length}/{milestones.length}</span>
      </div>
      {milestones.length === 0 ? (
        <div className="empty-state">Adicionem os momentos importantes que querem acompanhar juntos.</div>
      ) : (
        <ul className="timeline-list">
          {milestones.map((milestone) => (
            <li className={`timeline-item${milestone.completed ? ' is-complete' : ''}`} key={milestone.id}>
              <button
                className="timeline-check"
                onClick={() => void onToggle(milestone)}
                type="button"
                aria-label={`${milestone.completed ? 'Reabrir' : 'Concluir'} ${milestone.title}`}
                aria-pressed={milestone.completed}
              >
                {milestone.completed ? '✓' : ''}
              </button>
              <div className="timeline-item__body">
                <strong>{milestone.title}</strong>
                <span>{milestone.target_amount > 0 ? `Ao juntar ${currency.format(milestone.target_amount)}` : 'Um momento especial'}</span>
              </div>
              <button className="icon-button" onClick={() => void onDelete(milestone.id)} type="button" aria-label={`Excluir marco ${milestone.title}`}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="milestone-form" onSubmit={handleSubmit}>
        <span className="eyebrow">ADICIONAR UM MARCO</span>
        <input
          className="text-input"
          maxLength={120}
          placeholder="Ex.: escolher o local do noivado"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="Nome do marco"
          required
        />
        <div className="milestone-form__row">
          <input
            className="text-input"
            inputMode="decimal"
            min="0"
            placeholder="Valor da meta (opcional)"
            step="0.01"
            type="number"
            value={targetAmount}
            onChange={(event) => setTargetAmount(event.target.value)}
            aria-label="Valor da meta do marco"
          />
          <button className="primary-button" disabled={submitting} type="submit">Adicionar</button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </section>
  )
}
