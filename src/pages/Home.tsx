import { useId, useState, type FormEvent } from 'react';
import { formatMoney, groupMessage, inCurrency, splitBill, type Person, type SplitResult } from '../bill';

const TIP_CHOICES = [15, 18, 20, 25];

const CURRENCIES = [
  { label: 'Euros', code: 'EUR', rate: 0.92 },
  { label: 'Pounds', code: 'GBP', rate: 0.79 },
];

export default function Home() {
  const [bill, setBill] = useState('64.00');
  const [tipPercent, setTipPercent] = useState(18);
  const [people, setPeople] = useState<Person[]>([
    { id: 'guest-1', name: 'Guest 1' },
    { id: 'guest-2', name: 'Guest 2' },
  ]);
  const [nextGuest, setNextGuest] = useState(3);
  const [newName, setNewName] = useState('');
  const [result, setResult] = useState<SplitResult | null>(null);
  const [message, setMessage] = useState('');
  const [converted, setConverted] = useState('');
  const billId = useId();

  const parsed = Number.parseFloat(bill);
  const safeBill = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;

  function addGuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim() || `Guest ${nextGuest}`;
    setPeople([...people, { id: `guest-${nextGuest}`, name }]);
    setNextGuest(nextGuest + 1);
    setNewName('');
    setResult(null);
  }

  function removeGuest(id: string) {
    setPeople(people.filter((person) => person.id !== id));
    setResult(null);
  }

  function handleSplit() {
    if (people.length === 0) {
      setResult(null);
      return;
    }
    setMessage('');
    setConverted('');
    setResult(splitBill(safeBill, tipPercent, people));
  }

  return (
    <section className="panel">
      <h1>Split the bill</h1>
      <p className="lead">Work out the tip and share it evenly between your guests.</p>

      <div className="field">
        <label htmlFor={billId}>Bill amount</label>
        <input
          id={billId}
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={bill}
          onChange={(event) => {
            setBill(event.target.value);
            setResult(null);
          }}
        />
      </div>

      <fieldset className="tip-choices">
        <legend>Tip</legend>
        {TIP_CHOICES.map((choice) => (
          <button
            key={choice}
            type="button"
            className={choice === tipPercent ? 'chip chip-active' : 'chip'}
            aria-pressed={choice === tipPercent}
            onClick={() => {
              setTipPercent(choice);
              setResult(null);
            }}
          >
            {choice}%
          </button>
        ))}
      </fieldset>

      <div className="guests">
        <h2>Guests</h2>
        <ul className="guest-list">
          {people.map((person) => (
            <li key={person.id}>
              <span>{person.name}</span>
              <button
                type="button"
                className="remove"
                aria-label={`Remove ${person.name}`}
                onClick={() => removeGuest(person.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <form className="add-guest" onSubmit={addGuest}>
          <input
            aria-label="New guest name"
            placeholder="Guest name"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
          <button type="submit">Add guest</button>
        </form>
      </div>

      <button
        type="button"
        className="primary"
        onClick={handleSplit}
        disabled={people.length === 0}
      >
        Split the bill
      </button>
      {people.length === 0 && <p className="hint">Add at least one guest to split the bill.</p>}

      {result && (
        <div className="result" aria-live="polite">
          <p>
            Total with tip: <strong>{formatMoney(result.total)}</strong>
          </p>
          <p>
            Per person: <strong>{formatMoney(result.perPerson)}</strong>
          </p>
          <ul>
            {result.shares.map((share, index) => (
              <li key={`${share.name}-${index}`}>
                {share.name}: {formatMoney(share.share)}
              </li>
            ))}
          </ul>
          <p className="result-note">Largest share goes to {result.largest}.</p>
          <button type="button" className="chip" onClick={() => setMessage(groupMessage(result))}>
            Write a message
          </button>
          {CURRENCIES.map((currency) => (
            <button
              key={currency.code}
              type="button"
              className="chip"
              onClick={() => setConverted(inCurrency(result.total, currency.code, currency.rate))}
            >
              {currency.label}
            </button>
          ))}
          {message && <p>{message}</p>}
          {converted && <p>About {converted}</p>}
        </div>
      )}
    </section>
  );
}
