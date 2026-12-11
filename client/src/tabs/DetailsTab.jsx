import { Field, ImageUpload } from '../components/UI';
import { CATEGORIES } from '../utils';

// Used both in the "create event" step and in the editor
export default function DetailsTab({ ev, set, errors = {} }) {
  const inp = (k) => ({ value: ev[k] || '', onChange: (e) => set({ [k]: e.target.value }) });
  return (
    <div className="stack">
      <div className="grid2">
        <Field label="Event name" error={errors.name}><input {...inp('name')} maxLength={150} /></Field>
        <Field label="Category">
          <select {...inp('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
      </div>
      <Field label="Description"><textarea rows={4} {...inp('description')} /></Field>
      <div className="grid3">
        <Field label="Date" error={errors.date}><input type="date" {...inp('date')} /></Field>
        <Field label="Start time"><input type="time" {...inp('startTime')} /></Field>
        <Field label="End time" error={errors.endTime}><input type="time" {...inp('endTime')} /></Field>
      </div>
      <div className="grid2">
        <Field label="Mode">
          <select {...inp('mode')}><option value="offline">Offline (in person)</option><option value="online">Online</option></select>
        </Field>
        <Field label={ev.mode === 'online' ? 'Meeting link or platform' : 'Venue / location'}><input {...inp('venue')} /></Field>
      </div>
      <div className="grid3">
        <Field label="Organizer name"><input {...inp('organizerName')} /></Field>
        <Field label="Contact email"><input type="email" {...inp('contactEmail')} /></Field>
        <Field label="Contact phone"><input type="tel" {...inp('contactPhone')} /></Field>
      </div>
      <div className="grid2">
        <ImageUpload label="Event banner" value={ev.banner} onChange={(url) => set({ banner: url })} />
        <ImageUpload label="Event logo" value={ev.logo} onChange={(url) => set({ logo: url })} />
      </div>
    </div>
  );
}
