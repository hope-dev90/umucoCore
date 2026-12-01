import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAccess } from '../contexts/AccessContext';
import { useAuth } from '../contexts/AuthContext';
import { apiJson } from '../config/api';
import EcosystemShell from '../components/ecosystem/EcosystemShell';
import './Pricing.css';

// Set VITE_CONTACT_EMAIL to show a contact button for premium requests.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || '';

function formatPrice(plan, t, language) {
  if (plan.price === 0) return { amount: t('pricing.free'), per: '' };
  if (plan.price == null) return { amount: t('pricing.priceTbc'), per: '', tbc: true };
  const amount = new Intl.NumberFormat(language === 'fr' ? 'fr-RW' : 'en-RW', {
    style: 'currency', currency: plan.currency || 'RWF', maximumFractionDigits: 0,
  }).format(plan.price);
  const per = plan.billingInterval === 'year' ? t('pricing.perYear') : plan.billingInterval === 'month' ? t('pricing.perMonth') : '';
  return { amount, per };
}

export default function Pricing() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const access = useAccess();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiJson('/api/plans').then(setData).catch((e) => setError(e.message));
  }, []);

  const currentCode = user ? (access.isPremium ? 'premium' : 'free') : null;
  const tierLabel = (tier) => ({ free: t('pricing.tierFree'), premium: t('pricing.tierPremium'), staff: t('pricing.tierStaff') }[tier] || tier);

  return (
    <EcosystemShell>
      <div className="pricing">
        <header className="pricing-head">
          <h1>{t('pricing.title')}</h1>
          <p>{t('pricing.subtitle')}</p>
        </header>

        {error && <p className="pricing-error" role="alert">{error}</p>}
        {!data && !error && <div className="pricing-skeleton" aria-busy="true" />}

        {data && (
          <>
            <div className="pricing-grid">
              {data.plans.map((plan) => {
                const price = formatPrice(plan, t, language);
                const isCurrent = plan.code === currentCode;
                return (
                  <section key={plan.code} className={`pricing-card ${plan.code === 'premium' ? 'pricing-card--premium' : ''}`} aria-labelledby={`plan-${plan.code}`}>
                    <div className="pricing-card-top">
                      <h2 id={`plan-${plan.code}`}>{plan.name}</h2>
                      {isCurrent && <span className="pricing-current">{t('pricing.current')}</span>}
                    </div>
                    <p className="pricing-desc">{plan.description}</p>
                    <p className={`pricing-price ${price.tbc ? 'is-tbc' : ''}`}>
                      <strong>{price.amount}</strong>{price.per && <span> {price.per}</span>}
                    </p>
                    <ul className="pricing-features">
                      {plan.features.map((f) => <li key={f}>{f}</li>)}
                    </ul>
                    <dl className="pricing-terms">
                      {plan.durationDays ? <div><dt>{t('pricing.duration')}</dt><dd>{t('pricing.days', { n: plan.durationDays })}</dd></div> : null}
                      {plan.renewalTerms && <div><dt>{t('pricing.renewal')}</dt><dd>{plan.renewalTerms}</dd></div>}
                      {plan.cancellationTerms && <div><dt>{t('pricing.cancellation')}</dt><dd>{plan.cancellationTerms}</dd></div>}
                      {plan.code !== 'free' && <div><dt>{t('pricing.payment')}</dt><dd>{plan.paymentNote || t('pricing.noPayments')}</dd></div>}
                    </dl>
                    {plan.code !== 'free' && !data.paymentsEnabled && !isCurrent && CONTACT_EMAIL && (
                      <a className="pricing-cta" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('UmucoCore Premium')}`}>{t('pricing.contact')}</a>
                    )}
                    {plan.code === 'free' && !user && <Link className="pricing-cta pricing-cta--ghost" to="/signup">{t('nav.signup')}</Link>}
                  </section>
                );
              })}
            </div>

            <section className="pricing-rules" aria-labelledby="pricing-rules-title">
              <h2 id="pricing-rules-title">{t('pricing.restricted')}</h2>
              <ul>
                {data.rules.map((r) => (
                  <li key={r.key}>
                    <span>{r.label || r.key}</span>
                    <span className={`pricing-tier pricing-tier--${r.requiredTier}`}>{tierLabel(r.requiredTier)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </EcosystemShell>
  );
}
