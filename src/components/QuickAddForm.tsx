import { useState, type FormEvent } from 'react'
import type { Author } from '../types'
import './components.scss'

interface QuickAddFormProps {
  author: Author
  onAuthorChange: (author: Author) => void
  selectedTile: string | null
  onSubmit: (data: { author: Author; amount: number; note: string; tile_id: string | null }) => Promise<void>
}

const tileAmount = 100

export default function QuickAddForm({
  author,
  onAuthorChange,
  selectedTile,
  onSubmit,
}: QuickAddFormProps) {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const enteredAmount = selectedTile ? String(tileAmount) : amount
    const parsedAmount = Number(enteredAmount.replace(',', '.'))
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Informe um valor maior que zero.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSubmit({ author, amount: parsedAmount, note, tile_id: selectedTile })
      setAmount('')
      setNote('')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Não foi possível registrar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="panel quick-add" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">NOVO DEPÓSITO</span>
          <h2>Guardar um valor</h2>
        </div>
        <span className="quick-add__spark" aria-hidden="true">✳</span>
      </div>
      <label className="field-label" htmlFor="deposit-author">Quem está guardando?</label>
      <div className="author-switch" role="group" aria-label="Autor do depósito">
        {(['Isaías', 'Fabíola'] as const).map((name) => (
          <button
            type="button"
            className={author === name ? 'author-switch__option is-active' : 'author-switch__option'}
            onClick={() => onAuthorChange(name)}
            key={name}
          >
            {name}
          </button>
        ))}
      </div>
      <label className="field-label" htmlFor="deposit-amount">Valor (R$)</label>
      <div className="amount-input">
        <span>R$</span>
        <input
          id="deposit-amount"
          inputMode="decimal"
          min="0.01"
          placeholder="0,00"
          required
          type="number"
          step="0.01"
          readOnly={Boolean(selectedTile)}
          value={selectedTile ? String(tileAmount) : amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>
      {selectedTile && <p className="selected-tile">Passo selecionado: {selectedTile.replace('tile-', '#')} · R$ 100</p>}
      <label className="field-label" htmlFor="deposit-note">Anotação <span>(opcional)</span></label>
      <input
        className="text-input"
        id="deposit-note"
        maxLength={240}
        placeholder="Ex.: primeiro depósito do mês"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" disabled={submitting} type="submit">
        {submitting ? 'Registrando…' : 'Registrar depósito'}
        <span aria-hidden="true">↗</span>
      </button>
    </form>
  )
}
