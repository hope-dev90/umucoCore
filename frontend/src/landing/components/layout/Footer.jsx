import { useEffect, useState } from 'react';
import { CheckCircle, Mail, Share2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LINKS } from '../../config/links';
import ImigongoPattern from '../ui/ImigongoPattern';
import UmucoLogo from '../ui/UmucoLogo';
import { isValidEmail, subscribeToNewsletter } from '../../lib/newsletter';

const linkClass = 'transition-colors duration-200 hover:text-white';
const softGrey = 'text-[#CFC7C1]';

function FooterColumn({ title, links }) {
  return (
    <div className="flex flex-col items-start text-left lg:col-span-2">
      <h4 className="mb-4 font-sans text-lg font-bold tracking-wide text-brand-gold">{title}</h4>
      <ul className={`space-y-3 text-sm ${softGrey}`}>
        {links.map(({ label, href }) => (
          <li key={label}>
            <a href={href} className={linkClass}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NewsletterForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (status !== 'success') return undefined;
    const timer = setTimeout(() => setStatus('idle'), 5000);
    return () => clearTimeout(timer);
  }, [status]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) {
      setError(t('footer.invalidEmail'));
      return;
    }
    setStatus('loading');
    try {
      await subscribeToNewsletter(email);
      setEmail('');
      setStatus('success');
    } catch {
      setError(t('footer.invalidEmail'));
      setStatus('idle');
    }
  };

  if (status === 'success') {
    return (
      <p role="status" className="flex items-center gap-2 rounded-lg bg-green-400/10 px-4 py-3 text-sm font-medium text-green-300">
        <CheckCircle size={20} />
        {t('footer.subscribed')}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-md">
      <div className="flex items-center gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          {t('footer.emailPlaceholder')}
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('footer.emailPlaceholder')}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'newsletter-error' : undefined}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 transition-colors focus:border-brand-gold focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="rounded-lg bg-brand-gold px-5 py-3 text-sm font-semibold tracking-wide text-brand-ink transition-colors hover:bg-brand-blush disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'loading' ? '…' : t('footer.send')}
        </button>
      </div>
      {error && (
        <p id="newsletter-error" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}

export default function Footer() {
  const { t } = useLanguage();

  const exploreLinks = [
    { label: t('footer.exploreCulture'), href: LINKS.explore },
    { label: t('footer.kinyarwandaBasics'), href: LINKS.collections },
    { label: t('footer.oralTraditions'), href: LINKS.listen },
    { label: t('footer.virtualMuseum'), href: LINKS.explore },
  ];
  const communityLinks = [
    { label: t('footer.joinDiscussions'), href: LINKS.contribute },
    { label: t('footer.upcomingEvents'), href: LINKS.events },
    { label: t('footer.contributorProgram'), href: LINKS.contribute },
    { label: t('footer.partnerships'), href: LINKS.contribute },
  ];
  const legalLinks = [
    { label: t('footer.privacyPolicy'), href: LINKS.privacy },
    { label: t('footer.termsOfUse'), href: LINKS.terms },
    { label: t('footer.helpCenter'), href: LINKS.help },
    { label: 'Photo credits', href: '/credits' },
  ];

 const [taglineLead, ...taglineRest] = t('footer.tagline').split(/(?<=\.\s+\S+)\s+/);

  const share = () => {
    const data = { title: 'UmucoCore', url: window.location.href };
    if (navigator.share) navigator.share(data).catch(() => {});
    else navigator.clipboard?.writeText(data.url);
  };

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-b from-brand-cocoa to-brand-cocoa-deep px-6 pb-8 pt-16 text-white">
      <ImigongoPattern id="imigongo-footer" color="#D9B88F" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start text-left lg:col-span-5">
            <div className="mb-4 flex items-center gap-3">
              <UmucoLogo size={44} className="ring-2 ring-brand-gold/30" />
              <h3 className="font-sans text-3xl font-bold tracking-wide text-brand-cream">UmucoCore</h3>
            </div>
            <p className="mb-6 max-w-xl text-sm leading-relaxed text-brand-sand/70">
              {taglineLead}
              {taglineRest.length > 0 && (
                <>
                  <br />
                  {taglineRest.join(' ')}
                </>
              )}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={share}
                aria-label={t('footer.share')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-brand-sand/70 transition-colors hover:bg-brand-gold hover:text-brand-ink"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <a
                href={LINKS.help}
                aria-label={t('footer.contact')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-brand-sand/70 transition-colors hover:bg-brand-gold hover:text-brand-ink"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <FooterColumn title={t('footer.explore')} links={exploreLinks} />
          <FooterColumn title={t('footer.community')} links={communityLinks} />

          <div className="flex flex-col items-start text-left md:col-span-2 lg:col-span-3">
            <h4 className="mb-4 font-sans text-lg font-bold tracking-wide text-brand-gold">{t('footer.subscribe')}</h4>
            <p className={`mb-4 text-sm ${softGrey}`}>{t('footer.subscribeDesc')}</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-white/40 md:flex-row">
          <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {legalLinks.map(({ label, href }) => (
              <a key={label} href={href} className={linkClass}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}