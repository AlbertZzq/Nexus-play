import { useId, useRef, useState, type FormEvent } from 'react'
import { formatCad, type P2Game } from '../../data/p2Catalog'
import { latestTargetQuote, targetEditions, type PriceTarget } from '../../hooks/useWishlistTargets'
import '../../styles/p2-wishlist-target.css'

type Props = { game: P2Game; target?: PriceTarget; onChange: (target: PriceTarget | undefined) => void }

export function WishlistTarget({ game, target, onChange }: Props) {
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  const editorId = useId()
  const quote = target && latestTargetQuote(game, target)
  const difference = target && quote ? quote.cents - target.cents : undefined

  function finish(next: PriceTarget | undefined) {
    onChange(next)
    setEditing(false)
    editButton.current?.focus()
  }

  return <section className="p2-wishlist-target" aria-label={game.title + ' price target'}>
    {target && <div className="p2-target-summary">
      <strong>Target {formatCad(target.cents)}</strong>
      <p>{target.platform} · {target.edition}</p>
      {quote && difference !== undefined ? <>
        <p>Latest recorded price <strong>{formatCad(quote.cents)}</strong></p>
        <p>{quote.store} · <time dateTime={quote.checkedOn}>{quote.checkedOn}</time></p>
        <strong className={difference <= 0 ? 'p2-target-met' : undefined}>
          {difference === 0 ? 'At your target' : formatCad(Math.abs(difference)) + (difference < 0 ? ' under target' : ' above target')}
        </strong>
      </> : <p>No comparable recorded price for this platform and edition.</p>}
    </div>}
    <div className="p2-target-actions">
      <button className="p2-wishlist-toggle" type="button" aria-expanded={editing} aria-controls={editing ? editorId : undefined}
        ref={editButton} onClick={() => setEditing(!editing)}>
        {editing ? 'Cancel' : target ? 'Edit target' : 'Set price target'}
      </button>
      {target && <button className="p2-wishlist-toggle" type="button" onClick={() => finish(undefined)}>Clear target</button>}
    </div>
    {editing && <TargetEditor id={editorId} game={game} target={target} onChange={finish} />}
  </section>
}

function TargetEditor({ id, game, target, onChange }: Props & { id: string }) {
  const [platform, setPlatform] = useState<string>(target?.platform ?? game.platforms[0])
  const [edition, setEdition] = useState(() => target?.edition ?? targetEditions(game, platform)[0])
  const [amount, setAmount] = useState(target ? (target.cents / 100).toFixed(2) : '')
  const [invalid, setInvalid] = useState(false)
  const editions = targetEditions(game, platform)
  if (!editions.includes(edition)) editions.push(edition)

  function save(event: FormEvent) {
    event.preventDefault()
    const value = amount.trim()
    const [dollars, fraction = ''] = value.split('.')
    const cents = Number(dollars + fraction.padEnd(2, '0'))
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) || !Number.isSafeInteger(cents)) {
      setInvalid(true)
      return
    }
    onChange({ platform, edition, cents })
  }

  return <form id={id} onSubmit={save} aria-label={game.title + ' target editor'}>
    <label className="p2-library-control">Target platform
      <select value={platform} onChange={event => {
        const next = event.target.value
        const options = targetEditions(game, next)
        setPlatform(next)
        setEdition(options.includes(edition) ? edition : options[0])
      }}>{game.platforms.map(option => <option key={option}>{option}</option>)}</select>
    </label>
    <label className="p2-library-control">Target edition
      <select value={edition} onChange={event => setEdition(event.target.value)}>
        {editions.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
    <label className="p2-library-control">Target price (CAD)
      <input type="text" inputMode="decimal" placeholder="0.00" value={amount} aria-invalid={invalid}
        aria-describedby={invalid ? id + '-error' : undefined}
        onChange={event => { setAmount(event.target.value); setInvalid(false) }} />
    </label>
    {invalid && <p id={id + '-error'} role="alert">Enter a CAD amount of zero or more with up to two decimal places.</p>}
    <button className="p2-wishlist-toggle" type="submit">Save target</button>
  </form>
}
