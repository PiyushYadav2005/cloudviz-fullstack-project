import { useEffect, useState } from 'react';
import Topbar from '../components/layout/Topbar.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import { thresholdApi } from '../api/thresholdApi';

const METRICS = ['cpu', 'memory', 'storage', 'network'];

export default function SettingsPage() {
  const [form, setForm] = useState({ cpu: 80, memory: 80, storage: 85, network: 80, emailRecipients: [] });
  const [recipientInput, setRecipientInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    thresholdApi
      .get('global')
      .then((res) => {
        if (res.data) {
          setForm({
            cpu: res.data.cpu,
            memory: res.data.memory,
            storage: res.data.storage,
            network: res.data.network,
            emailRecipients: res.data.emailRecipients || [],
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSlider = (metric) => (e) => setForm((f) => ({ ...f, [metric]: Number(e.target.value) }));

  const addRecipient = () => {
    if (!recipientInput) return;
    setForm((f) => ({ ...f, emailRecipients: [...f.emailRecipients, recipientInput] }));
    setRecipientInput('');
  };

  const removeRecipient = (email) =>
    setForm((f) => ({ ...f, emailRecipients: f.emailRecipients.filter((r) => r !== email) }));

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await thresholdApi.update('global', form);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Topbar title="Settings" />
        <main className="flex-1 p-6">
          <Loader label="Loading thresholds…" />
        </main>
      </>
    );
  }

  return (
    <>
      <Topbar title="Settings" />
      <main className="flex-1 overflow-y-auto p-6 max-w-2xl space-y-6">
        <div className="panel p-6">
          <h3 className="font-display font-medium mb-1">Default alert thresholds</h3>
          <p className="text-sm text-text-secondary mb-5">
            Applied to any server without its own override. Crossing these triggers an alert and an email.
          </p>

          <div className="space-y-5">
            {METRICS.map((metric) => (
              <div key={metric}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="capitalize text-text-primary">{metric}</span>
                  <span className="metric-num text-accent">{form[metric]}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={form[metric]}
                  onChange={handleSlider(metric)}
                  className="w-full accent-accent"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <h3 className="font-display font-medium mb-1">Email recipients</h3>
          <p className="text-sm text-text-secondary mb-4">Who gets notified when a threshold is crossed.</p>

          <div className="flex gap-2 mb-3">
            <input
              type="email"
              value={recipientInput}
              onChange={(e) => setRecipientInput(e.target.value)}
              placeholder="admin@example.com"
              className="flex-1 bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <Button variant="secondary" onClick={addRecipient}>
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {form.emailRecipients.map((email) => (
              <span
                key={email}
                className="flex items-center gap-1.5 bg-surface2 border border-border rounded-full px-3 py-1 text-xs"
              >
                {email}
                <button onClick={() => removeRecipient(email)} className="text-text-muted hover:text-critical">
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </Button>
          {saved && <span className="text-sm text-healthy">Saved</span>}
        </div>
      </main>
    </>
  );
}
