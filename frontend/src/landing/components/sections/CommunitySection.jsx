import { FilePlus, LayoutDashboard, Quote } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LINKS } from '../../config/links';
import communityImg from '../../assets/images/community-guardian.jpg';
import StoryTeaser from './StoryTeaser';

function ProverbBlock() {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 py-12 text-center sm:px-6 sm:py-20">
      <figure className="mx-auto flex max-w-4xl flex-col items-center">
        <Quote className="mb-2 h-8 w-8 fill-current text-brand/30 sm:mb-4 sm:h-12 sm:w-12" aria-hidden="true" />
        <blockquote lang="rw" className="mb-2 text-xl font-bold tracking-tight text-brand sm:mb-4 sm:text-3xl md:text-4xl lg:text-5xl">
          “{t('community.proverb')}”
        </blockquote>
        <figcaption className="mb-2 text-sm font-medium tracking-wide text-brand sm:mb-3 sm:text-base md:text-lg">
          {t('community.proverbTranslation')}
        </figcaption>
        <p className="mb-6 max-w-md text-sm italic text-brand-muted sm:mb-8">{t('community.exploreWisdom')}</p>
        <a
          href={LINKS.signup}
          className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold tracking-wide text-brand-cream shadow-sm transition-colors hover:bg-brand-deep sm:w-auto"
        >
          {t('community.createAccount')}
        </a>
      </figure>
    </section>
  );
}

function GuardianBanner() {
  const { t } = useLanguage();
  return (
    <section className="w-full px-4 pb-12 sm:px-6 sm:pb-20 md:pb-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 overflow-hidden rounded-3xl bg-brand text-white shadow-xl lg:min-h-[460px] lg:grid-cols-2">
        <div className="flex flex-col items-start justify-center p-6 text-left sm:p-8 md:p-12 lg:p-16">
          <h2 className="mb-4 text-2xl font-bold leading-[1.2] tracking-tight text-brand-cream sm:mb-6 sm:text-3xl md:text-4xl lg:text-5xl lg:leading-[1.15]">
            {t('community.becomeGuardian')}
          </h2>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-brand-sand/80 sm:mb-8">{t('community.joinNetwork')}</p>

          <div className="flex w-full flex-row flex-wrap items-center gap-3 sm:flex-nowrap">
            <a
              href={LINKS.contribute}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-blush px-4 py-3 text-xs font-bold tracking-wide text-brand shadow-sm transition-colors hover:bg-brand-sand sm:flex-initial sm:px-6 sm:text-sm"
            >
              <FilePlus className="h-4 w-4" />
              <span>{t('community.contribute')}</span>
            </a>
            <a
              href={LINKS.dashboard}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-brand-sand/30 px-4 py-3 text-xs font-bold tracking-wide text-brand-cream transition-colors hover:bg-white/5 sm:flex-initial sm:px-6 sm:text-sm"
            >
              <LayoutDashboard className="h-4 w-4 text-brand-sand/60" />
              <span>{t('community.dashboard')}</span>
            </a>
          </div>
        </div>

        <div className="relative hidden min-h-[300px] lg:block">
          <img
            src={communityImg}
            alt={t('community.imageAlt')}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-brand-dark/10" />
        </div>
      </div>
    </section>
  );
}

export default function CommunitySection() {
  return (
    <div className="border-t border-brand-sand/40">
      <StoryTeaser />
      <ProverbBlock />
      <GuardianBanner />
    </div>
  );
}
