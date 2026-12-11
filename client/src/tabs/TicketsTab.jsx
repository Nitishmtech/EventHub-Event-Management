import { Field } from '../components/UI';
import { fromLocalInput, toLocalInput } from '../utils';

export default function TicketsTab({ ev, set, availability }) {
  const tickets = ev.tickets || [];
  const upd = (i, patch) => set({ tickets: tickets.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const registered = (t) => availability?.tickets?.find((a) => String(a._id) === String(t._id))?.registered ?? 0;
  const sum = tickets.reduce((s, t) => s + (Number(t.quantity) || 0), 0);

  return (
    <div className="stack">
      <section className="card stack">
        <h3>Ticket categories</h3>
        <p className="muted">All tickets are free. Categories decide who registers and how many seats each group gets.</p>
        {tickets.length === 0 && <p className="muted">No categories yet. Add at least one to publish.</p>}
        {tickets.map((t, i) => (
          <div className="row gap wrap end" key={t._id || i}>
            <Field label="Category name"><input value={t.name} onChange={(e) => upd(i, { name: e.target.value })} placeholder="General, Student Pass, VIP" /></Field>
            <Field label="Seats" hint={t._id ? `${registered(t)} registered` : ''}>
              <input type="number" min="0" value={t.quantity} onChange={(e) => upd(i, { quantity: e.target.value === '' ? '' : Number(e.target.value) })} />
            </Field>
            <button type="button" className="btn ghost small" onClick={() => set({ tickets: tickets.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
        <div><button type="button" className="btn ghost" onClick={() => set({ tickets: [...tickets, { name: '', quantity: 50 }] })}>Add category</button></div>
      </section>

      <section className="card stack">
        <h3>Capacity and dates</h3>
        <Field label="Maximum registrations for the whole event" hint={`0 means no overall limit. Total seats across categories: ${sum}.`}>
          <input type="number" min="0" value={ev.maxRegistrations ?? 0} onChange={(e) => set({ maxRegistrations: Number(e.target.value) || 0 })} />
        </Field>
        <div className="grid2">
          <Field label="Registration opens"><input type="datetime-local" value={toLocalInput(ev.regStart)} onChange={(e) => set({ regStart: fromLocalInput(e.target.value) })} /></Field>
          <Field label="Registration closes"><input type="datetime-local" value={toLocalInput(ev.regEnd)} onChange={(e) => set({ regEnd: fromLocalInput(e.target.value) })} /></Field>
        </div>
        <p className="muted">Registration stops automatically when seats run out or the closing time passes.</p>
      </section>
    </div>
  );
}
