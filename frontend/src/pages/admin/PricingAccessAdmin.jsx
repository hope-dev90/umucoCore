import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import { apiJson } from '../../config/api';
import './PricingAccessAdmin.css';

// Admin → Pricing & access. Prices, plan texts, which content needs Premium,
// and manual premium grants (no payment provider is connected yet).
const TIERS = ['free', 'premium', 'staff'];

function PlanEditor({ plan, onSaved }) {
  const [form, setForm] = useState(() => ({
    name: plan.name || '',
    description: plan.description || '',
    price: plan.price == null ? '' : String(plan.price),
    currency: plan.currency || 'RWF',
    billingInterval: plan.billingInterval || '',
    durationDays: plan.durationDays ?? '',
    features: (plan.features || []).join('\n'),
    renewalTerms: plan.renewalTerms || '',
    cancellationTerms: plan.cancellationTerms || '',
    paymentNote: plan.paymentNote || '',
    isPublished: plan.isPublished !== false,
  }));
  const [status, setStatus] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setStatus('Saving…');
    try {
      const body = {
        ...form,
        durationDays: form.durationDays === '' ? null : Number(form.durationDays),
        billingInterval: form.billingInterval || null,
        features: form.features.split('\n').map((x) => x.trim()).filter(Boolean),
      };
      const r = await apiJson(`/api/admin/ecosystem/plans/${plan.code}`, { method: 'PUT', body: JSON.stringify(body) });
      setStatus('Saved');
      onSaved(r.plan);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <form className="paa-card" onSubmit={save}>
      <h3>{plan.code === 'free' ? 'Free plan' : 'Premium plan'} <code>{plan.code}</code></h3>
      <div className="paa-grid">
        <label>Name<input value={form.name} onChange={set('name')} required /></label>
        <label>Price (leave empty = “to be announced”)<input inputMode="decimal" value={form.price} onChange={set('price')} placeholder="Not set" /></label>
        <label>Currency<input value={form.currency} onChange={set('currency')} maxLength={3} /></label>
        <label>Billing interval
          <select value={form.billingInterval} onChange={set('billingInterval')}>
            <option value="">None</option><option value="month">Month</option><option value="year">Year</option>
          </select>
        </label>
        <label>Access period (days)<input inputMode="numeric" value={form.durationDays} onChange={set('durationDays')} /></label>
        <label className="paa-check"><input type="checkbox" checked={form.isPublished} onChange={set('isPublished')} /> Shown on the pricing page</label>
      </div>
      <label>Description<textarea rows={2} value={form.description} onChange={set('description')} /></label>
      <label>Features (one per line)<textarea rows={5} value={form.features} onChange={set('features')} /></label>
      <label>Renewal terms<textarea rows={2} value={form.renewalTerms} onChange={set('renewalTerms')} /></label>
      <label>Cancellation terms<textarea rows={2} value={form.cancellationTerms} onChange={set('cancellationTerms')} /></label>
      <label>Payment note<textarea rows={2} value={form.paymentNote} onChange={set('paymentNote')} /></label>
      <div className="paa-actions"><button type="submit">Save plan</button><span role="status">{status}</span></div>
    </form>
  );
}

export default function PricingAccessAdmin() {
  const [plans, setPlans] = useState([]);
  const [rules, setRules] = useState([]);
  const [subs, setSubs] = useState([]);
  const [grant, setGrant] = useState({ email: '', planCode: 'premium', endsAt: '', note: '' });
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const [p, r, s] = await Promise.all([
      apiJson('/api/admin/ecosystem/plans'),
      apiJson('/api/admin/ecosystem/access-rules'),
      apiJson('/api/admin/ecosystem/subscriptions'),
    ]);
    setPlans(p.plans || []);
    setRules(r.rules || []);
    setSubs(s.subscriptions || []);
  }, []);
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, [load]);

  const setRule = async (rule, requiredTier) => {
    try {
      await apiJson(`/api/admin/ecosystem/access-rules/${encodeURIComponent(rule.resource_key)}`, { method: 'PUT', body: JSON.stringify({ requiredTier }) });
      setRules((list) => list.map((x) => (x.resource_key === rule.resource_key ? { ...x, required_tier: requiredTier } : x)));
      setMsg(`“${rule.label || rule.resource_key}” now needs: ${requiredTier}`);
    } catch (e) { setMsg(e.message); }
  };

  const doGrant = async (e) => {
    e.preventDefault();
    try {
      await apiJson('/api/admin/ecosystem/subscriptions', { method: 'POST', body: JSON.stringify({ ...grant, endsAt: grant.endsAt || null }) });
      setMsg(`Premium granted to ${grant.email}`);
      setGrant((g) => ({ ...g, email: '', note: '' }));
      load();
    } catch (err) { setMsg(err.message); }
  };

  const revoke = async (id) => {
    try { await apiJson(`/api/admin/ecosystem/subscriptions/${id}`, { method: 'DELETE' }); load(); } catch (e) { setMsg(e.message); }
  };

  return (
    <Layout>
      <div className="paa">
        <Link to="/admin" className="paa-back">← Admin</Link>
        <h1>Pricing &amp; access</h1>
        <p className="paa-lede">Set plan prices and terms, choose which experiences need Premium, and grant Premium by hand. Online payment is not connected yet.</p>
        {msg && <p className="paa-msg" role="status">{msg}</p>}

        <section>
          <h2>Plans</h2>
          <div className="paa-plans">{plans.map((p) => <PlanEditor key={p.code} plan={p} onSaved={(np) => setPlans((l) => l.map((x) => (x.code === np.code ? np : x)))} />)}</div>
        </section>

        <section>
          <h2>Access rules</h2>
          <p className="paa-hint">Checked on the server for every request. Anything without a rule is treated as Premium.</p>
          <table className="paa-table">
            <thead><tr><th>Content</th><th>Key</th><th>Needs</th></tr></thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.resource_key}>
                  <td>{r.label}</td>
                  <td><code>{r.resource_key}</code></td>
                  <td>
                    <select value={r.required_tier} onChange={(e) => setRule(r, e.target.value)} aria-label={`Required plan for ${r.label || r.resource_key}`}>
                      {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2>Grant Premium</h2>
          <form className="paa-card paa-grant" onSubmit={doGrant}>
            <label>User e-mail<input type="email" required value={grant.email} onChange={(e) => setGrant({ ...grant, email: e.target.value })} /></label>
            <label>Ends on (optional — default is the plan's access period)<input type="date" value={grant.endsAt} onChange={(e) => setGrant({ ...grant, endsAt: e.target.value })} /></label>
            <label>Note<input value={grant.note} onChange={(e) => setGrant({ ...grant, note: e.target.value })} /></label>
            <div className="paa-actions"><button type="submit">Grant</button></div>
          </form>
          <table className="paa-table">
            <thead><tr><th>User</th><th>Plan</th><th>Status</th><th>Ends</th><th /></tr></thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td>{s.user_name}<br /><small>{s.user_email}</small></td>
                  <td>{s.plan_code}</td>
                  <td>{s.status}</td>
                  <td>{s.ends_at ? new Date(s.ends_at).toLocaleDateString() : '—'}</td>
                  <td>{s.status === 'active' && <button type="button" className="paa-link" onClick={() => revoke(s.id)}>Revoke</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </Layout>
  );
}
