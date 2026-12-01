import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import UmucoLogo from '../components/UmucoLogo';
import { useLanguage } from '../contexts/LanguageContext';

// Opened from the "Copy code" button in verification / reset emails.
// The code travels in the URL fragment (#123456), which is never sent to the server.
export default function CopyCode() {
  const { t } = useLanguage();
  const code = (typeof window !== 'undefined' ? window.location.hash : '').replace(/\D/g, '').slice(0, 6);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  // Older copy method: works in browsers that block the Clipboard API.
  const legacyCopy = () => {
    const field = document.createElement('textarea');
    field.value = code;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(field);
    return ok;
  };

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      ok = legacyCopy();
    }
    setCopied(ok);
    setFailed(!ok);
  };

  // Try straight away; some browsers only allow it after a tap, so the button stays.
  useEffect(() => { if (code.length === 6) copy(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="min-h-screen bg-[#F4F0EA] flex items-center justify-center px-4 font-sans">
      <section className="w-full max-w-sm bg-[#FDFBF7] border border-[#EADBC8] rounded-[20px] shadow-[0_18px_40px_rgba(44,26,20,0.12)] p-7 text-center">
        <UmucoLogo style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', overflow: 'hidden' }} />
        {code.length === 6 ? (
          <>
            <h1 className="mt-4 text-xl font-bold text-[#2C1A14]">{t('copyCode.title')}</h1>
            <p className="mt-1 text-sm text-[#6F5B55]">{copied ? t('copyCode.copiedHint') : t('copyCode.hint')}</p>
            <div className="mt-5 flex justify-center gap-1.5 select-all" aria-label={code}>
              {code.split('').map((d, i) => (
                <span key={i} className="w-11 h-14 rounded-xl border border-[#EADBC8] bg-white flex items-center justify-center text-2xl font-bold text-[#2C1A14] font-mono">{d}</span>
              ))}
            </div>
            <button
              type="button"
              onClick={copy}
              className={`mt-6 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold transition-colors ${copied ? 'bg-[#2F6B3D] text-white' : 'bg-[#8D493A] hover:bg-[#3E2723] text-[#FDFBF7]'}`}
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? t('copyCode.copied') : t('copyCode.copy')}
            </button>
            {failed && <p className="mt-3 text-xs text-[#8D493A]" role="alert">{t('copyCode.failed')}</p>}
            <p className="mt-5 text-xs text-[#8C847E]">{t('copyCode.backHint')}</p>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-xl font-bold text-[#2C1A14]">{t('copyCode.missingTitle')}</h1>
            <p className="mt-2 text-sm text-[#6F5B55]">{t('copyCode.missingText')}</p>
          </>
        )}
        <Link to="/login" className="mt-4 inline-block text-sm font-semibold text-[#8D493A] hover:underline">{t('copyCode.toSignIn')}</Link>
      </section>
    </main>
  );
}
