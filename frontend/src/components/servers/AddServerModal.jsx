import { useState } from 'react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';

const INSTANCE_TYPES = ['bx2-2x8', 'bx2-4x16', 'bx2-8x32', 'bx2-16x64', 'bx2-32x128'];
const REGIONS = ['us-south', 'us-east', 'eu-de', 'eu-gb', 'jp-tok'];

export default function AddServerModal({ open, onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    instanceId: '',
    region: 'us-south',
    instanceType: 'bx2-4x16',
    hourlyCost: 0.19,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onCreate(form);
      onClose();
      setForm({ name: '', instanceId: '', region: 'us-south', instanceType: 'bx2-4x16', hourlyCost: 0.19 });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add a server to monitor">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="text-xs text-text-secondary">
          Display name
          <input
            required
            value={form.name}
            onChange={update('name')}
            placeholder="checkout-api"
            className="mt-1 w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
          />
        </label>
        <label className="text-xs text-text-secondary">
          Instance ID
          <input
            required
            value={form.instanceId}
            onChange={update('instanceId')}
            placeholder="ibm-vsi-checkout-api"
            className="mt-1 w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary font-mono outline-none focus:border-accent"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-text-secondary">
            Region
            <select
              value={form.region}
              onChange={update('region')}
              className="mt-1 w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-text-secondary">
            Instance type
            <select
              value={form.instanceType}
              onChange={update('instanceType')}
              className="mt-1 w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
            >
              {INSTANCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="text-xs text-critical">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add server'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
